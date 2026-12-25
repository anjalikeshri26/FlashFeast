import "dotenv/config";

const need = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Missing env var ${k}`);
  return v;
};

export const config = {
  port: Number(process.env.PORT ?? 4000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  databaseUrl: need("DATABASE_URL"),
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  razorpayKeyId: need("RAZORPAY_KEY_ID"),
  razorpayKeySecret: need("RAZORPAY_KEY_SECRET"),
  razorpayWebhookSecret: need("RAZORPAY_WEBHOOK_SECRET"),
  adminKey: need("ADMIN_KEY"),
  holdMinutes: Number(process.env.HOLD_MINUTES ?? 10),
  defaultStock: Number(process.env.DEFAULT_STOCK ?? 200),
  taxRate: 0.05,
  deliveryFee: 39,
};
