import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User { name: string; email: string; phone: string; address: string }

export const useAuth = create<{ token: string; user: User | null; login: (token: string, user: User) => void; logout: () => void }>()(
  persist(
    (set) => ({
      token: "", user: null,
      login: (token, user) => set({ token, user }),
      logout: () => set({ token: "", user: null }),
    }),
    { name: "flashfeast-auth" }
  )
);
