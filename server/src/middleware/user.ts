import type { NextFunction, Request, Response } from "express";
import { redis } from "../redis";

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  try {
    const t = req.header("authorization")?.replace("Bearer ", "");
    const id = t ? await redis.get(`session:${t}`) : null;
    if (!id) return res.status(401).json({ error: "Please log in again" });
    res.locals.userId = id;
    const key = req.header("Idempotency-Key");
    if (key) req.headers["idempotency-key"] = `${id.slice(0, 36)}:${key}`.slice(0, 100);
    next();
  } catch (e) { next(e); }
}
