import { Router } from "express";
import { randomBytes, randomInt } from "node:crypto";
import { z } from "zod";
import { pool } from "../db";
import { redis } from "../redis";
import { ah, HttpError } from "../middleware/errors";
import { rateLimit } from "../middleware/rateLimit";

const phone = z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number");
const sid = process.env.TWILIO_ACCOUNT_SID, token = process.env.TWILIO_AUTH_TOKEN, service = process.env.TWILIO_VERIFY_SID;
const sms = Boolean(sid && token && service);
if (!sms && process.env.NODE_ENV === "production") throw new Error("Twilio settings are required in production");

async function twilio(path: string, body: Record<string, string>) {
  const res = await fetch(`https://verify.twilio.com/v2/Services/${service}/${path}`, {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64") },
    body: new URLSearchParams(body),
  });
  return { ok: res.ok, data: (await res.json()) as { status?: string } };
}

export const auth = Router();

auth.post("/otp", rateLimit(5, 600), ah(async (req, res) => {
  const p = phone.parse(req.body.phone);
  if (!(await redis.set(`otp-wait:${p}`, "1", "EX", 30, "NX"))) throw new HttpError(429, "Wait 30 seconds before asking again");
  if (sms) {
    if (!(await twilio("Verifications", { To: `+91${p}`, Channel: "sms" })).ok) throw new HttpError(502, "Could not send the OTP");
  } else {
    const code = String(randomInt(100000, 1000000));
    await redis.set(`otp:${p}`, code, "EX", 300);
    console.log(`[dev only] OTP for ${p}: ${code}`);
  }
  res.json({ ok: true });
}));

auth.post("/verify", rateLimit(10, 600), ah(async (req, res) => {
  const b = z.object({
    phone, code: z.string().regex(/^\d{6}$/, "Enter the 6-digit OTP"),
    profile: z.object({ name: z.string().trim().min(2).max(80), email: z.string().email(), address: z.string().trim().min(8).max(300) }).optional(),
  }).parse(req.body);
  const tries = await redis.incr(`otp-tries:${b.phone}`);
  if (tries === 1) await redis.expire(`otp-tries:${b.phone}`, 600);
  if (tries > 5) throw new HttpError(429, "Too many attempts, try again later");
  const valid = sms
    ? (await twilio("VerificationCheck", { To: `+91${b.phone}`, Code: b.code })).data.status === "approved"
    : (await redis.get(`otp:${b.phone}`)) === b.code;
  if (!valid) throw new HttpError(400, "Wrong or expired OTP");
  await redis.del(`otp:${b.phone}`, `otp-tries:${b.phone}`);
  if (b.profile) await pool.query("INSERT INTO users (phone,name,email,address) VALUES ($1,$2,$3,$4) ON CONFLICT (phone) DO NOTHING", [b.phone, b.profile.name, b.profile.email, b.profile.address]);
  const { rows } = await pool.query("SELECT id,name,email,phone,address FROM users WHERE phone=$1", [b.phone]);
  if (!rows[0]) throw new HttpError(404, "No account for this number. Please sign up.");
  const session = randomBytes(32).toString("hex");
  await redis.set(`session:${session}`, rows[0].id, "EX", 7 * 86400);
  res.json({ token: session, user: rows[0] });
}));
