import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine } from "../types";
import { priceFor } from "../lib/pricing";
import { uid } from "../lib/uid";

const keyOf = (l: Pick<CartLine, "dishId" | "removed" | "added">) =>
  `${l.dishId}|${[...l.removed].sort().join(",")}|${[...l.added].sort().join(",")}`;

interface CartState {
  lines: CartLine[];
  open: boolean;
  add: (l: { dishId: string; qty: number; removed: string[]; added: string[] }) => void;
  update: (lineId: string, patch: { qty?: number; removed?: string[]; added?: string[] }) => void;
  setQty: (lineId: string, qty: number) => void;
  remove: (lineId: string) => void;
  clear: () => void;
  setOpen: (o: boolean) => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      open: false,
      add: (l) => {
        const existing = get().lines.find((x) => keyOf(x) === keyOf(l));
        if (existing) return get().setQty(existing.lineId, existing.qty + l.qty);
        set({ lines: [...get().lines, { ...l, lineId: uid(), unitPrice: priceFor(l.dishId, l.added) }] });
      },
      update: (lineId, patch) =>
        set({
          lines: get().lines.map((x) => {
            if (x.lineId !== lineId) return x;
            const next = { ...x, ...patch };
            return { ...next, unitPrice: priceFor(next.dishId, next.added) };
          }),
        }),
      setQty: (lineId, qty) =>
        set({
          lines: qty <= 0
            ? get().lines.filter((x) => x.lineId !== lineId)
            : get().lines.map((x) => (x.lineId === lineId ? { ...x, qty: Math.min(qty, 20) } : x)),
        }),
      remove: (lineId) => set({ lines: get().lines.filter((x) => x.lineId !== lineId) }),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "flashfeast-cart", partialize: (s) => ({ lines: s.lines }) }
  )
);

export const cartCount = (lines: CartLine[]) => lines.reduce((s, l) => s + l.qty, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
