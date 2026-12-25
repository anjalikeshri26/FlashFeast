import type { NextFunction, Request, Response } from "express";
import { pool } from "../db";
import { redis } from "../redis";

/**
 * Same Idempotency-Key → same response, and only one request runs at a time per key.
 * Protects checkout from double clicks and network retries.
 */
export async function idempotency(req: Request, res: Response, next: NextFunction) {
  const key = req.header("Idempotency-Key");
  if (!key || key.length > 100) return res.status(400).json({ error: "Idempotency-Key header required" });

  const saved = await pool.query("SELECT status_code, response FROM idempotency_keys WHERE key=$1", [key]);
  if (saved.rows[0]) return res.status(saved.rows[0].status_code).json(saved.rows[0].response);

  const lock = await redis.set(`idem-lock:${key}`, "1", "EX", 30, "NX");
  if (!lock) return res.status(409).json({ error: "Request already in progress" });

  const json = res.json.bind(res);
  res.json = (body: unknown) => {
    if (res.statusCode < 500) {
      pool.query("INSERT INTO idempotency_keys (key,status_code,response) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING", [key, res.statusCode, JSON.stringify(body)])
        .finally(() => redis.del(`idem-lock:${key}`));
    } else redis.del(`idem-lock:${key}`);
    return json(body);
  };
  next();
}
