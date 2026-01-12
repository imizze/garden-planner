
import { create } from 'zustand';

interface User {
    email: string;
    name?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string) => void;
  signup: (email: string, name: string) => void;
  logout: () => void;
}

// Simple helper to check localStorage on init
const getInitialAuth = () => {
    try {
        const stored = localStorage.getItem('harvestpak_auth');
        if (stored) return JSON.parse(stored);
    } catch (e) { console.error(e); }
    return { isAuthenticated: false, user: null };
};

export const useAuthStore = create<AuthState>((set) => ({
  ...getInitialAuth(),
  login: (email: string) => {
      const state = { isAuthenticated: true, user: { email } };
      localStorage.setItem('harvestpak_auth', JSON.stringify(state));
      set(state);
  },
  signup: (email: string, name: string) => {
      const state = { isAuthenticated: true, user: { email, name } };
      localStorage.setItem('harvestpak_auth', JSON.stringify(state));
      set(state);
  },
  logout: () => {
      localStorage.removeItem('harvestpak_auth');
      set({ isAuthenticated: false, user: null });
  }
}));
