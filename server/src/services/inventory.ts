import { redis } from "../redis";
import { pool } from "../db";

/**
 * Stock lives in Redis (stock:<dishId>) so checks are atomic under heavy load.
 * A hold (hold:<orderId>) remembers what an unpaid order reserved.
 */

// KEYS = stock keys..., hold key ; ARGV = qty per stock key...
// All-or-nothing: if any dish is short, nothing is decremented.
const RESERVE = `
local n = #KEYS - 1
for i = 1, n do
  local have = tonumber(redis.call('GET', KEYS[i]) or '0')
  if have < tonumber(ARGV[i]) then return i end
end
for i = 1, n do
  redis.call('DECRBY', KEYS[i], ARGV[i])
  redis.call('HINCRBY', KEYS[#KEYS], KEYS[i], ARGV[i])
end
return 0
`;

// Put held stock back and delete the hold (idempotent: a missing hold does nothing)
const RELEASE = `
local h = redis.call('HGETALL', KEYS[1])
for i = 1, #h, 2 do redis.call('INCRBY', h[i], h[i+1]) end
redis.call('DEL', KEYS[1])
return #h / 2
`;

const stockKey = (dishId: string) => `stock:${dishId}`;
const holdKey = (orderId: string) => `hold:${orderId}`;

export async function loadStockIntoRedis() {
  const { rows } = await pool.query("SELECT id, stock FROM dishes");
  const pipe = redis.pipeline();
  // NX → don't overwrite live counters on restart
  for (const r of rows) pipe.set(stockKey(r.id), r.stock, "NX");
  await pipe.exec();
}

/** Returns null on success, or the dishId that is out of stock */
export async function reserve(orderId: string, items: { dishId: string; qty: number }[]) {
  const merged = new Map<string, number>();
  for (const it of items) merged.set(it.dishId, (merged.get(it.dishId) ?? 0) + it.qty);
  const ids = [...merged.keys()];
  const res = (await redis.eval(
    RESERVE,
    ids.length + 1,
    ...ids.map(stockKey), holdKey(orderId),
    ...ids.map((id) => String(merged.get(id)))
  )) as number;
  return res === 0 ? null : ids[res - 1];
}

export async function release(orderId: string) {
  return redis.eval(RELEASE, 1, holdKey(orderId));
}

/** Paid → the reservation becomes a sale; persist the new counts to Postgres */
export async function commit(orderId: string) {
  const held = await redis.hgetall(holdKey(orderId));
  await redis.del(holdKey(orderId));
  for (const [key, qty] of Object.entries(held)) {
    await pool.query("UPDATE dishes SET stock = GREATEST(stock - $2, 0) WHERE id = $1", [key.replace("stock:", ""), Number(qty)]);
  }
}

export async function stockLevels() {
  const keys = await redis.keys("stock:*");
  if (!keys.length) return {};
  const vals = await redis.mget(...keys);
  return Object.fromEntries(keys.map((k, i) => [k.replace("stock:", ""), Number(vals[i] ?? 0)]));
}

/** A paid order was cancelled → put its dishes back on sale */
export async function restock(orderId: string) {
  const { rows } = await pool.query("SELECT dish_id, SUM(qty)::int AS qty FROM order_items WHERE order_id=$1 GROUP BY dish_id", [orderId]);
  for (const r of rows) {
    await redis.incrby(stockKey(r.dish_id), r.qty);
    await pool.query("UPDATE dishes SET stock = stock + $2 WHERE id=$1", [r.dish_id, r.qty]);
  }
}
