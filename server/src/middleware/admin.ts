import type { NextFunction, Request, Response } from "express";
import { timingSafeEqual } from "node:crypto";
import { config } from "../config";

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const got = Buffer.from(req.header("x-admin-key") ?? "");
  const want = Buffer.from(config.adminKey);
  if (got.length !== want.length || !timingSafeEqual(got, want)) return res.status(401).json({ error: "Unauthorised" });
  next();
}
