import type { NextFunction, Request, Response } from "express";
import { redis } from "../redis";

/** Fixed-window limiter per IP, backed by Redis so it works across instances */
export const rateLimit = (limit: number, windowSec: number) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const key = `rl:${req.ip}:${req.baseUrl}${req.path}:${Math.floor(Date.now() / 1000 / windowSec)}`;
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, windowSec);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, limit - n));
    if (n > limit) return res.status(429).json({ error: "Too many requests, slow down" });
    next();
  };
