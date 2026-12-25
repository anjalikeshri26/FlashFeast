import { Router } from "express";
import { pool } from "../db";
import { requireAdmin } from "../middleware/admin";
import { ah } from "../middleware/errors";

export const admin = Router();
admin.use(requireAdmin);

admin.get("/stats", ah(async (_req, res) => {
  const PAIDISH = "('PAID','ACCEPTED','PREPARING','READY','PICKED_UP')";
  const [today, cancel, byHour, top, live] = await Promise.all([
    pool.query(`SELECT COALESCE(SUM(total),0)::int AS revenue, COUNT(*)::int AS n FROM orders WHERE status IN ${PAIDISH} AND created_at >= date_trunc('day', now())`),
    pool.query(`SELECT COALESCE(AVG(CASE WHEN status IN ('CANCELLED','EXPIRED') THEN 1 ELSE 0 END),0) * 100 AS rate FROM orders WHERE created_at >= now() - interval '7 days'`),
    pool.query(`SELECT EXTRACT(HOUR FROM created_at)::int AS hour, COUNT(*)::int AS orders FROM orders WHERE status IN ${PAIDISH} AND created_at >= date_trunc('day', now()) GROUP BY 1 ORDER BY 1`),
    pool.query(`SELECT i.dish_id AS "dishId", SUM(i.qty)::int AS qty FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.status IN ${PAIDISH} AND o.created_at >= now() - interval '7 days' GROUP BY 1 ORDER BY 2 DESC LIMIT 5`),
    pool.query(`SELECT id, status, customer_name AS customer, total, created_at AS "createdAt" FROM orders WHERE status IN ('PAID','ACCEPTED','PREPARING','READY') ORDER BY created_at LIMIT 50`),
  ]);
  const n = today.rows[0].n;
  res.json({
    revenueToday: today.rows[0].revenue,
    ordersToday: n,
    avgTicket: n ? Math.round(today.rows[0].revenue / n) : 0,
    cancelRate: Number(Number(cancel.rows[0].rate).toFixed(1)),
    byHour: byHour.rows.length ? byHour.rows : [{ hour: new Date().getHours(), orders: 0 }],
    topDishes: top.rows,
    liveOrders: live.rows,
  });
}));
