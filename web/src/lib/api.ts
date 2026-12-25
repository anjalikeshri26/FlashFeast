import type { CartLine, OrderStatus } from "../types";

export const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "";

import { useAuth } from "../store/auth";

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(API_URL + path, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${useAuth.getState().token}`, ...(init.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith("/api/admin")) useAuth.getState().logout();
  if (!res.ok) throw new Error(body.error || res.statusText);
  return body as T;
}

export interface CheckoutResponse {
  orderId: string;
  razorpayOrderId: string;
  amount: number; // paise
  currency: string;
  keyId: string;
  expiresAt: string;
}

export interface OrderDTO {
  id: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  etaMinutes: number;
  items: { dishId: string; qty: number; removed: string[]; added: string[]; unitPrice: number }[];
  events: { status: OrderStatus; at: string }[];
}

export interface StatsDTO {
  revenueToday: number;
  ordersToday: number;
  avgTicket: number;
  cancelRate: number;
  byHour: { hour: number; orders: number }[];
  topDishes: { dishId: string; qty: number }[];
  liveOrders: { id: string; status: OrderStatus; customer: string; total: number; createdAt: string }[];
}

export const api = {
  sendOtp: (phone: string) => req("/api/auth/otp", { method: "POST", body: JSON.stringify({ phone }) }),
  verifyOtp: (body: object) => req<{ token: string; user: import("../store/auth").User }>("/api/auth/verify", { method: "POST", body: JSON.stringify(body) }),
  checkout: (lines: CartLine[], customer: { name: string; phone: string; address: string }, idempotencyKey: string) =>
    req<CheckoutResponse>("/api/checkout", {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({
        customer,
        items: lines.map(({ dishId, qty, removed, added }) => ({ dishId, qty, removed, added })),
      }),
    }),
  verifyPayment: (p: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
    req<{ ok: true; orderId: string }>("/api/payments/verify", { method: "POST", body: JSON.stringify(p) }),
  order: (id: string) => req<OrderDTO>(`/api/orders/${id}`),
  stats: (adminKey: string) => req<StatsDTO>("/api/admin/stats", { headers: { "x-admin-key": adminKey } }),
  setStatus: (id: string, status: OrderStatus, adminKey: string) =>
    req<{ ok: true }>(`/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "x-admin-key": adminKey },
      body: JSON.stringify({ status }),
    }),
};
