import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import * as SecureStore from "expo-secure-store";
export type SessionUser = { id: string; name: string; email: string; role: "USER" | "ADMIN" | "SELLER" };
type SessionPayload = { accessToken: string; refreshToken: string; user: SessionUser };
type AuthState = { accessToken: string | null; refreshToken: string | null; user: SessionUser | null; setSession: (session: SessionPayload) => void; clearSession: () => void };
const secureStorage = { getItem: (name: string) => SecureStore.getItemAsync(name), setItem: (name: string, value: string) => SecureStore.setItemAsync(name, value), removeItem: (name: string) => SecureStore.deleteItemAsync(name) };
export const useAuthStore = create<AuthState>()(persist((set) => ({
  accessToken: null, refreshToken: null, user: null,
  setSession: (session) => set({ accessToken: session.accessToken, refreshToken: session.refreshToken, user: session.user }),
  clearSession: () => set({ accessToken: null, refreshToken: null, user: null }),
}), { name: "supernova-session", storage: createJSONStorage(() => secureStorage), partialize: (state) => ({ accessToken: state.accessToken, refreshToken: state.refreshToken, user: state.user }) as AuthState }));
