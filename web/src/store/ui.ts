import { create } from "zustand";

interface UIState {
  customizing: { dishId: string; lineId?: string } | null;
  openCustomizer: (dishId: string, lineId?: string) => void;
  closeCustomizer: () => void;
}

export const useUI = create<UIState>((set) => ({
  customizing: null,
  openCustomizer: (dishId, lineId) => set({ customizing: { dishId, lineId } }),
  closeCustomizer: () => set({ customizing: null }),
}));
