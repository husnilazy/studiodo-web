import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API_URL } from "./api";
import type { CallResult } from "./portal";

// The cashier ("crew") session of the web cashier at /kru. Its own cookie, never the owner's: the API rejects a crew token on every
// owner route, and these helpers never fall back to the owner's session.
export const CREW_COOKIE = "studiodo_kru";
export const CREW_NAME_COOKIE = "studiodo_kru_nama";

export async function crewCall<T = unknown>(method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE", path: string, body?: unknown): Promise<CallResult<T>> {
  const token = (await cookies()).get(CREW_COOKIE)?.value;
  if (!token) redirect("/kru/masuk");
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return { ok: false, error: "Tidak dapat terhubung ke server STUDIODO. Coba lagi.", status: 0 };
  }
  if (res.status === 401) redirect("/kru/masuk?sesi=habis");
  const parsed = (await res.json().catch(() => undefined)) as unknown;
  if (!res.ok) return { ok: false, error: (parsed as { error?: string } | undefined)?.error ?? `Permintaan gagal (HTTP ${res.status})`, status: res.status };
  return { ok: true, data: parsed as T };
}

export async function crewFetch<T>(path: string): Promise<T> {
  const result = await crewCall<T>("GET", path);
  if (!result.ok) throw new Error(result.error);
  return result.data;
}
