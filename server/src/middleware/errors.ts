import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) return res.status(400).json({ error: err.errors[0]?.message ?? "Invalid input" });
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: "Internal error" });
};

/** Wrap async route handlers so thrown errors reach errorHandler */
export const ah =
  <T extends (...a: any[]) => Promise<unknown>>(fn: T) =>
  (req: any, res: any, next: any) => fn(req, res, next).catch(next);
