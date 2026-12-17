"use client";
import { useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
export function AuthBootstrap() {
  const setSession = useAuthStore((state) => state.setSession);
  useEffect(() => { let active = true; fetch(`${API}/auth/refresh`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: "{}" }).then((response) => response.ok ? response.json() : null).then((payload) => { if (active && payload?.data?.accessToken && payload?.data?.user) setSession(payload.data.user, payload.data.accessToken); }).catch(() => undefined); return () => { active = false; }; }, [setSession]);
  return null;
}
