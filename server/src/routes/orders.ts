import { Router } from "express";
import { z } from "zod";
import { pool } from "../db";
import { requireAdmin } from "../middleware/admin";
import { ah, HttpError } from "../middleware/errors";
import { requireUser } from "../middleware/user";
import { etaFor, transition, type OrderStatus } from "../services/orders";

export const orders = Router();

orders.get("/:id", requireUser, ah(async (req, res) => {
  if (!z.string().uuid().safeParse(req.params.id).success) throw new HttpError(404, "Order not found");
  const o = await pool.query("SELECT id, status, total, created_at FROM orders WHERE id=$1 AND user_id=$2", [req.params.id, res.locals.userId]);
  if (!o.rows[0]) throw new HttpError(404, "Order not found");
  const [items, events, prep] = await Promise.all([
    pool.query('SELECT dish_id AS "dishId", qty, removed, added, unit_price AS "unitPrice" FROM order_items WHERE order_id=$1', [req.params.id]),
    pool.query("SELECT status, at FROM order_events WHERE order_id=$1 ORDER BY at", [req.params.id]),
    pool.query("SELECT MAX(d.prep_mins) AS p FROM order_items i JOIN dishes d ON d.id=i.dish_id WHERE i.order_id=$1", [req.params.id]),
  ]);
  const status = o.rows[0].status as OrderStatus;
  res.json({
    id: o.rows[0].id, status, total: o.rows[0].total, createdAt: o.rows[0].created_at,
    etaMinutes: etaFor(status, Number(prep.rows[0]?.p ?? 15)),
    items: items.rows, events: events.rows,
  });
}));

/** Kitchen moves an order through its states */
orders.patch("/:id/status", requireAdmin, ah(async (req, res) => {
  const { status } = z.object({
    status: z.enum(["ACCEPTED", "PREPARING", "READY", "PICKED_UP", "CANCELLED"]),
  }).parse(req.body);
  await transition(req.params.id, status);
  res.json({ ok: true });
}));
