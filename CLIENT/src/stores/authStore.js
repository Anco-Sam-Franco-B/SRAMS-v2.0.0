import { create } from "zustand";
import api from "../api/axios";

const useAuthStore = create((set, get) => ({
  user: null,
  status: "loading", // "loading" | "authenticated" | "unauthenticated"

  setUser: (user) => set({ user, status: user ? "authenticated" : "unauthenticated" }),

  checkAuth: async () => {
    try {
      const { data } = await api.get("/auth/me");
      set({ user: data.user, status: "authenticated" });
    } catch {
      set({ user: null, status: "unauthenticated" });
    }
  },

  login: async (credentials) => {
    const res = await api.post("/auth/login", credentials);
    const data = res.data;
    if (data.requires2FA) {
      return { requires2FA: true, tempToken: data.tempToken, user: data.user };
    }
    set({ user: data.user, status: "authenticated" });
    return data;
  },

  logout: async () => {
    try { await api.post("/auth/logout"); } catch {}
    set({ user: null, status: "unauthenticated" });
  },
}));

export default useAuthStore;
