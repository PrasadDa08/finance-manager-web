import { create } from "zustand";

interface User {
  id: number;
  name: string;
  email: string;
  terms_accepted_at: string | null;
}

interface AuthState {
  user: User | null;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => {
    set({ user });
  },
  logout: () => {
    set({ user: null });
  },
}));
