import { Router } from "express";
import { z } from "zod";
import { tx } from "../db";
import { config } from "../config";
import { ah, HttpError } from "../middleware/errors";
import { idempotency } from "../middleware/idempotency";
import { rateLimit } from "../middleware/rateLimit";
import { priceCart } from "../services/pricing";
import { release, reserve } from "../services/inventory";
import { rzp } from "../services/razorpay";
import { requireUser } from "../middleware/user";
import { randomUUID } from "node:crypto";

const Body = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(80),
    phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    address: z.string().trim().min(8).max(300),
  }),
  items: z.array(z.object({
    dishId: z.string(),
    qty: z.number().int().min(1).max(20),
    removed: z.array(z.string()).max(20).default([]),
    added: z.array(z.string()).max(20).default([]),
  })).min(1).max(30),
});

export const checkout = Router();

/**
 * 1. validate + price on the server
 * 2. atomically hold stock in Redis (all-or-nothing)
 * 3. create Razorpay order
 * 4. persist order + items in one transaction
 * Any failure after step 2 releases the hold (compensating action).
 */
checkout.post("/", rateLimit(10, 60), requireUser, idempotency, ah(async (req, res) => {
  const body = Body.parse(req.body);
  const priced = await priceCart(body.items);
  const orderId = randomUUID();

  const short = await reserve(orderId, priced.items);
  if (short) throw new HttpError(409, `Sorry, ${short.replace(/-/g, " ")} just sold out`);

  try {
    const rzOrder = await rzp.orders.create({ amount: priced.total * 100, currency: "INR", receipt: orderId.slice(0, 40) });
    const expiresAt = new Date(Date.now() + config.holdMinutes * 60_000);

    await tx(async (c) => {
      await c.query(
        `INSERT INTO orders (id, customer_name, phone, address, subtotal, tax, delivery_fee, total, razorpay_order_id, hold_expires_at, user_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [orderId, body.customer.name, body.customer.phone, body.customer.address, priced.subtotal, priced.tax, priced.deliveryFee, priced.total, rzOrder.id, expiresAt, res.locals.userId]
      );
      for (const it of priced.items) {
        await c.query(
          "INSERT INTO order_items (order_id, dish_id, qty, unit_price, removed, added) VALUES ($1,$2,$3,$4,$5,$6)",
          [orderId, it.dishId, it.qty, it.unitPrice, it.removed, it.added]
        );
      }
      await c.query("INSERT INTO order_events (order_id, status) VALUES ($1,'PENDING_PAYMENT')", [orderId]);
    });

    res.status(201).json({
      orderId,
      razorpayOrderId: rzOrder.id,
      amount: priced.total * 100,
      currency: "INR",
      keyId: config.razorpayKeyId,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (e) {
    await release(orderId);
    throw e;
  }
}));
