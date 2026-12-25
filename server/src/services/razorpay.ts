import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "node:crypto";
import { config } from "../config";

export const rzp = new Razorpay({ key_id: config.razorpayKeyId, key_secret: config.razorpayKeySecret });

const safeEq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Signature returned to the browser after checkout */
export const verifyCheckoutSignature = (orderId: string, paymentId: string, signature: string) =>
  safeEq(createHmac("sha256", config.razorpayKeySecret).update(`${orderId}|${paymentId}`).digest("hex"), signature);

/** Signature on server-to-server webhooks (computed over the raw body) */
export const verifyWebhookSignature = (rawBody: Buffer, signature: string) =>
  safeEq(createHmac("sha256", config.razorpayWebhookSecret).update(rawBody).digest("hex"), signature);
