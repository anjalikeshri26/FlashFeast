import express, { Router } from "express";
import { z } from "zod";
import { ah, HttpError } from "../middleware/errors";
import { markPaid } from "../services/orders";
import { rzp, verifyCheckoutSignature, verifyWebhookSignature } from "../services/razorpay";

export const payments = Router();

/** Browser calls this right after Razorpay's success handler */
payments.post("/verify", express.json(), ah(async (req, res) => {
  const b = z.object({ razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string() }).parse(req.body);
  if (!verifyCheckoutSignature(b.razorpay_order_id, b.razorpay_payment_id, b.razorpay_signature)) throw new HttpError(400, "Invalid signature");
  const payment = await rzp.payments.fetch(b.razorpay_payment_id);
  const orderId = await markPaid(b.razorpay_order_id, b.razorpay_payment_id, Number(payment.amount), payment);
  res.json({ ok: true, orderId });
}));

/**
 * Razorpay → server webhook (set it to POST /api/payments/webhook, event payment.captured).
 * Guarantees the order is confirmed even if the user closes the tab before /verify runs.
 */
payments.post("/webhook", express.raw({ type: "application/json" }), ah(async (req, res) => {
  const sig = req.header("x-razorpay-signature") ?? "";
  if (!verifyWebhookSignature(req.body as Buffer, sig)) throw new HttpError(400, "Bad webhook signature");
  const event = JSON.parse((req.body as Buffer).toString("utf8"));
  if (event.event === "payment.captured") {
    const p = event.payload.payment.entity;
    await markPaid(p.order_id, p.id, Number(p.amount), p);
  }
  res.json({ ok: true });
}));
