import { create } from "zustand";
import type { SessionUser } from "@/lib/schemas/auth";

// Holds the safe (token-free) user profile for UI display. The actual auth
// tokens live server-side in the httpOnly session cookie, not here.
interface AuthState {
  user: SessionUser | null;
  setUser: (user: SessionUser | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
