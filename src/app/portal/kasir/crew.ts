"use server";

import { revalidatePath } from "next/cache";
import { portalCall } from "@/lib/portal";
import type { ActionResult } from "@/lib/portalTypes";

// Cashier accounts (owner only). The API validates the booth belongs to the signed-in tenant and the password length.

const UUID = /^[0-9a-f-]{36}$/i;

async function done(result: { ok: true } | { ok: false; error: string }): Promise<ActionResult> {
  if (!result.ok) return { ok: false, error: result.error };
  revalidatePath("/portal/kasir/pengaturan");
  return { ok: true, data: undefined };
}

export async function createCrewAction(input: { name: string; login: string; password: string; kioskKeyId: string }) {
  return done(await portalCall("POST", "/api/crew", { name: String(input.name), login: String(input.login), password: String(input.password), kioskKeyId: String(input.kioskKeyId) }));
}

export async function updateCrewAction(id: string, patch: { password?: string; kioskKeyId?: string; active?: boolean }) {
  if (!UUID.test(id)) return { ok: false as const, error: "Akun tidak valid." };
  const body = {
    ...(patch.password !== undefined ? { password: String(patch.password) } : {}),
    ...(patch.kioskKeyId !== undefined ? { kioskKeyId: String(patch.kioskKeyId) } : {}),
    ...(patch.active !== undefined ? { active: Boolean(patch.active) } : {}),
  };
  return done(await portalCall("PATCH", `/api/crew/${id}`, body));
}

export async function deleteCrewAction(id: string) {
  if (!UUID.test(id)) return { ok: false as const, error: "Akun tidak valid." };
  return done(await portalCall("DELETE", `/api/crew/${id}`));
}
