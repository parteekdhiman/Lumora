import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '@/utils/api';

export type UserRole = "employer" | "jobseeker";

interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  profile?: any;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (data: { user: User; token: string }) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: ({ user, token }) => set({ user, token, isAuthenticated: true }),
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } catch (error) {
          console.error("Logout error", error);
        } finally {
          set({ user: null, token: null, isAuthenticated: false });
        }
      },
    }),
    { name: 'auth-storage' }
  )
);
