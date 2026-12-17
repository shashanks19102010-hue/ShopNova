import * as SecureStore from "expo-secure-store";
import { useAuthStore } from "../store/auth-store";
const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000/api/v1";
let refreshing: Promise<boolean> | null = null;
type ApiOptions = RequestInit & { auth?: boolean; retry?: boolean };
async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) return false;
  if (!refreshing) {
    refreshing = fetch(`${API_BASE}/auth/refresh`, { method: "POST", headers: { "Content-Type": "application/json", "X-Client-Platform": "mobile" }, body: JSON.stringify({ refreshToken }) }).then(async (response) => {
      if (!response.ok) return false;
      const payload = await response.json() as { data?: { accessToken: string; refreshToken: string; user: unknown } };
      if (!payload.data?.accessToken || !payload.data.refreshToken) return false;
      useAuthStore.getState().setSession(payload.data as never); return true;
    }).catch(() => false).finally(() => { refreshing = null; });
  }
  return refreshing;
}
export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { auth = true, retry = true, headers, ...rest } = options; const token = useAuthStore.getState().accessToken;
  const response = await fetch(`${API_BASE}${path}`, { ...rest, headers: { "Content-Type": "application/json", "X-Client-Platform": "mobile", ...(auth && token ? { Authorization: `Bearer ${token}` } : {}), ...headers } });
  if (response.status === 401 && auth && retry && await refreshAccessToken()) return apiFetch<T>(path, { ...options, retry: false });
  const payload = await response.json().catch(() => ({})) as { data?: T; error?: { message?: string }; message?: string };
  if (!response.ok) throw new Error(payload.error?.message || payload.message || `Request failed (${response.status})`);
  return (payload.data ?? payload) as T;
}
export async function clearLocalSession() { await SecureStore.deleteItemAsync("supernova-session"); useAuthStore.getState().clearSession(); }
