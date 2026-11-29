"use server";

import { revalidatePath } from "next/cache";
import { portalCall } from "@/lib/portal";
import type { ActionResult } from "@/lib/portalTypes";

// "Harga photobooth": one default price for the tenant (the customer picks no package, only how many extra prints), optionally
// different per booth. Built on what the API already enforces: the one-price flow, the package price, per-booth overrides and the
// "tambah print" setting. The same steps as the desktop app.

const UUID = /^[0-9a-f-]{36}$/i;

export type PricingInput = {
  mode: "single" | "standard";
  packageId: string | null; // null = make a new package
  price: number;
  photoCount: number;
  /** Booth id → own price, or null to follow the default. Only booths whose value changed. */
  boothPrices: Record<string, number | null>;
  printing: { enabled: boolean; label: string; price: number; max: number };
};

type BoothDetail = { overrides?: Record<string, string>; packageOverrides?: Record<string, { price?: number; active?: boolean }> };
type TenantConfig = { kioskFlow?: { order?: string[]; enabled?: Record<string, boolean> } | null };

const DEFAULT_ORDER = ["tutorial", "packages", "orientation", "payment", "frame", "capture", "preview", "result"];
const DEFAULT_ENABLED = { tutorial: false, orientation: true, frame: true, preview: true };
const whole = (v: unknown, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number(v) || 0)));

/** Returns the package that is now sold, so the form keeps pointing at it (never creating a second new one). */
export async function savePricingAction(input: PricingInput): Promise<ActionResult<{ packageId: string | null }>> {
  const mode = input.mode === "single" ? "single" : "standard";
  let packageId = input.packageId && UUID.test(input.packageId) ? input.packageId : null;
  const price = whole(input.price, 0, 100_000_000);
  const photoCount = whole(input.photoCount, 1, 30);

  const printing = await portalCall("PATCH", "/api/config/printing", {
    enabled: Boolean(input.printing.enabled), label: String(input.printing.label).slice(0, 80), price: whole(input.printing.price, 0, 100_000_000), max: whole(input.printing.max, 1, 20),
  });
  if (!printing.ok) return { ok: false, error: printing.error };

  if (mode === "single") {
    if (!packageId) {
      const created = await portalCall<{ id: string }>("POST", "/api/packages", { name: "Photobooth", price, photoCount });
      if (!created.ok) return { ok: false, error: created.error };
      packageId = created.data.id;
    } else {
      const updated = await portalCall("PATCH", `/api/packages/${packageId}`, { price, photoCount });
      if (!updated.ok) return { ok: false, error: updated.error };
    }
    for (const [boothId, own] of Object.entries(input.boothPrices ?? {})) {
      if (!UUID.test(boothId)) continue;
      // Read first: saving a booth replaces all of its overrides, so the others must be carried over.
      const detail = await portalCall<BoothDetail>("GET", `/api/booths/${boothId}`);
      if (!detail.ok) return { ok: false, error: detail.error };
      const overrides = { ...(detail.data.packageOverrides ?? {}) };
      const entry = { ...(overrides[packageId] ?? {}) };
      if (own === null) delete entry.price; else entry.price = whole(own, 0, 100_000_000);
      if (Object.keys(entry).length) overrides[packageId] = entry; else delete overrides[packageId];
      const saved = await portalCall("PUT", `/api/booths/${boothId}`, { overrides: detail.data.overrides ?? {}, packageOverrides: overrides });
      if (!saved.ok) return { ok: false, error: saved.error };
    }
  }

  const config = await portalCall<TenantConfig>("GET", "/api/config/tenant");
  if (!config.ok) return { ok: false, error: config.error };
  const flow = config.data.kioskFlow;
  const hasFlow = Boolean(flow?.order?.length);
  const saved = await portalCall("PATCH", "/api/config/kiosk-flow", {
    order: hasFlow ? flow!.order : DEFAULT_ORDER, enabled: hasFlow ? flow!.enabled ?? {} : DEFAULT_ENABLED, mode, singlePackageId: mode === "single" ? packageId : null,
  });
  if (!saved.ok) return { ok: false, error: saved.error };
  revalidatePath("/portal/paket");
  return { ok: true, data: { packageId } };
}
