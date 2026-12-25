import type pg from "pg";
import { pool, tx } from "../db";
import { HttpError } from "../middleware/errors";
import { commit, release, restock } from "./inventory";
import { rzp } from "./razorpay";
import { emitOrderStatus } from "../socket";

export type OrderStatus =
  | "PENDING_PAYMENT" | "PAID" | "ACCEPTED" | "PREPARING" | "READY" | "PICKED_UP" | "CANCELLED" | "EXPIRED";

/** Allowed state transitions — anything else is rejected */
const NEXT: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ["PAID", "EXPIRED", "CANCELLED"],
  PAID: ["ACCEPTED", "CANCELLED"],
  ACCEPTED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY"],
  READY: ["PICKED_UP"],
  PICKED_UP: [],
  CANCELLED: [],
  EXPIRED: [],
};

export function etaFor(status: OrderStatus, prep: number) {
  const left: Record<OrderStatus, number> = {
    PENDING_PAYMENT: prep + 15, PAID: prep + 15, ACCEPTED: prep + 12, PREPARING: Math.ceil(prep / 2) + 12,
    READY: 12, PICKED_UP: 8, CANCELLED: 0, EXPIRED: 0,
  };
  return left[status];
}

async function writeTransition(c: pg.PoolClient, orderId: string, to: OrderStatus, note?: string) {
  await c.query("UPDATE orders SET status=$2 WHERE id=$1", [orderId, to]);
  await c.query("INSERT INTO order_events (order_id,status,note) VALUES ($1,$2,$3)", [orderId, to, note ?? null]);
  await c.query("INSERT INTO outbox (topic,payload) VALUES ('order.status', $1)", [JSON.stringify({ orderId, status: to })]);
}

export async function transition(orderId: string, to: OrderStatus, note?: string) {
  const prev = await tx(async (c) => {
    // row lock → two kitchen screens can't move the same order at once
    const { rows } = await c.query("SELECT status FROM orders WHERE id=$1 FOR UPDATE", [orderId]);
    if (!rows[0]) throw new HttpError(404, "Order not found");
    const from = rows[0].status as OrderStatus;
    if (!NEXT[from].includes(to)) throw new HttpError(409, `Can't move order from ${from} to ${to}`);
    await writeTransition(c, orderId, to, note);
    if (to === "CANCELLED") await c.query("UPDATE payments SET status='refund_due' WHERE order_id=$1 AND status='captured'", [orderId]);
    return from;
  });
  if (to === "CANCELLED" && prev !== "PENDING_PAYMENT") await restock(orderId);
  else if (to === "CANCELLED" || to === "EXPIRED") await release(orderId);
}

/**
 * Called from both the client-side verify call and the Razorpay webhook.
 * Safe to run twice: the payment id is a primary key and the status check is inside the lock.
 */
export async function markPaid(razorpayOrderId: string, paymentId: string, amountPaise: number, raw: unknown) {
  const orderId = await tx(async (c) => {
    const { rows } = await c.query("SELECT id, status, total FROM orders WHERE razorpay_order_id=$1 FOR UPDATE", [razorpayOrderId]);
    const o = rows[0];
    if (!o) throw new HttpError(404, "Unknown Razorpay order");
    const ins = await c.query(
      "INSERT INTO payments (razorpay_payment_id, order_id, amount, status, raw) VALUES ($1,$2,$3,'captured',$4) ON CONFLICT DO NOTHING",
      [paymentId, o.id, amountPaise, JSON.stringify(raw ?? {})]
    );
    if (ins.rowCount === 0) return o.id as string; // already processed
    if (o.status !== "PENDING_PAYMENT") {
      // paid after expiry/cancel, or paid twice → give the money back
      await c.query("UPDATE payments SET status='refund_due' WHERE razorpay_payment_id=$1", [paymentId]);
      return o.id as string;
    }
    if (amountPaise !== o.total * 100) throw new HttpError(400, "Amount mismatch");
    await writeTransition(c, o.id, "PAID", `payment ${paymentId}`);
    return o.id as string;
  });
  await commit(orderId);
  return orderId;
}

/** Expire unpaid orders whose stock hold ran out and give the stock back */
export function startHoldSweeper() {
  setInterval(() => sweep().catch(console.error), 30_000);
}

async function sweep() {
  const { rows } = await pool.query("SELECT id FROM orders WHERE status='PENDING_PAYMENT' AND hold_expires_at < now() LIMIT 100");
  for (const r of rows) await transition(r.id, "EXPIRED", "payment window elapsed").catch(console.error);
  const due = await pool.query("UPDATE payments SET status='refunding' WHERE status='refund_due' RETURNING razorpay_payment_id AS id, amount");
  for (const p of due.rows) {
    let status = "refunded";
    try { await rzp.payments.refund(p.id, { amount: p.amount }); }
    catch (e) { console.error("Refund failed", p.id, e); status = "refund_due"; }
    await pool.query("UPDATE payments SET status=$2 WHERE razorpay_payment_id=$1", [p.id, status]);
  }
}

/** Outbox relay: publishes committed events to WebSocket clients exactly in order */
export function startOutboxRelay() {
  setInterval(() => relay().catch(console.error), 500);
}

async function relay() {
    const { rows } = await pool.query(
      "SELECT o.id, o.payload, d.prep FROM outbox o LEFT JOIN LATERAL (SELECT MAX(dd.prep_mins) AS prep FROM order_items oi JOIN dishes dd ON dd.id=oi.dish_id WHERE oi.order_id = (o.payload->>'orderId')::uuid) d ON true WHERE o.processed_at IS NULL ORDER BY o.id LIMIT 200"
    );
    for (const r of rows) {
      const { orderId, status } = r.payload as { orderId: string; status: OrderStatus };
      emitOrderStatus(orderId, status, etaFor(status, Number(r.prep ?? 15)));
      await pool.query("UPDATE outbox SET processed_at=now() WHERE id=$1", [r.id]);
    }
}
