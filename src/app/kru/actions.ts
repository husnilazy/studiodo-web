"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_URL } from "@/lib/api";
import { CREW_COOKIE, CREW_NAME_COOKIE, crewCall } from "@/lib/crew";
import { SESSION_MAX_AGE } from "@/lib/portal";
import type { ActionResult } from "@/lib/portalTypes";

export type CrewLoginState = { error: string | null };

export async function crewLoginAction(_prev: CrewLoginState, formData: FormData): Promise<CrewLoginState> {
  const login = String(formData.get("login") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!login || !password) return { error: "Username dan password wajib diisi" };
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/crew-auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ login, password }), cache: "no-store" });
  } catch {
    return { error: "Tidak dapat terhubung ke server. Coba lagi beberapa saat lagi." };
  }
  const body = (await res.json().catch(() => ({}))) as { token?: string; name?: string; error?: string };
  if (!res.ok || !body.token) return { error: body.error ?? (res.status === 404 ? "Server belum mendukung akun kasir." : "Gagal masuk. Coba lagi.") };
  const options = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_MAX_AGE };
  const jar = await cookies();
  jar.set(CREW_COOKIE, body.token, options);
  jar.set(CREW_NAME_COOKIE, String(body.name ?? ""), options);
  redirect("/kru");
}

export async function crewLogoutAction(): Promise<void> {
  const jar = await cookies();
  jar.delete(CREW_COOKIE);
  jar.delete(CREW_NAME_COOKIE);
  redirect("/kru/masuk");
}

// Server actions can be called directly, so the paths a cashier may reach are listed here too (the API enforces them regardless).
const PATH = /^\/api\/(pos\/(catalog|shifts|orders|queue)(\/[a-z0-9_-]+)*|finance\/(transactions|detail\/(session|order|voucher)\/[a-f0-9-]{36}|offline\/[a-f0-9-]{36}\/confirm))(\?[a-z0-9=&_-]*)?$/i;
const METHODS = new Set(["GET", "POST", "PATCH"]);

export async function crewPosAction<T = unknown>(method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE", path: string, body?: unknown): Promise<ActionResult<T>> {
  if (!METHODS.has(method) || !PATH.test(path) || path.includes("..")) return { ok: false, error: "Permintaan tidak valid." };
  const result = await crewCall<T>(method, path, body);
  return result.ok ? { ok: true, data: result.data } : { ok: false, error: result.error };
}
