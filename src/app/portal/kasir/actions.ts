"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { portalCall } from "@/lib/portal";
import { DRAWER_COOKIE } from "@/lib/drawer";
import type { ActionResult } from "@/lib/portalTypes";

// One narrow server action for the whole POS UI (terminal, queue board, shifts, settings). The browser never sees the
// session token; this only forwards to /api/pos/* (plus the two finance actions below) so it can't be pointed anywhere else.
const PATH = /^\/api\/pos\/[a-z0-9/_-]+(\?[a-z0-9=&_-]*)?$/i;
// From the transaction detail screen: confirm offline cash, and the read-only DOKU status check.
const FINANCE_PATH = /^\/api\/finance\/(offline\/[a-f0-9-]{36}\/confirm|detail\/session\/[a-f0-9-]{36}\/doku-status)$/i;
const METHODS = new Set(["GET", "POST", "PATCH", "PUT", "DELETE"]);

/** Remembers which drawer this browser works. Not a permission: the API checks the booth belongs to the signed-in tenant. */
export async function setDrawerAction(boothId: string): Promise<void> {
  const jar = await cookies();
  if (/^[0-9a-f-]{36}$/i.test(boothId)) jar.set(DRAWER_COOKIE, boothId, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 365 * 86_400 });
  else jar.delete(DRAWER_COOKIE);
  revalidatePath("/portal/kasir", "layout");
}

export async function posAction<T = unknown>(method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE", path: string, body?: unknown): Promise<ActionResult<T>> {
  if (!METHODS.has(method) || !(PATH.test(path) || (method === "POST" && FINANCE_PATH.test(path))) || path.includes("..")) return { ok: false, error: "Permintaan tidak valid." };
  const result = await portalCall<T>(method, path, body);
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, data: result.data };
}
