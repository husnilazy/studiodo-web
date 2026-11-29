import { BoothPriceForm, type PricingData } from "@/components/BoothPriceForm";
import { PackageManager } from "@/components/PackageManager";
import { PageHeader } from "@/components/dash/PageHeader";
import { portalCall, portalFetch } from "@/lib/portal";
import type { PackageRow } from "@/lib/portalTypes";

export const dynamic = "force-dynamic";

/** What the "Harga photobooth" form needs. An older API (or one failing call) hides the form instead of breaking the page. */
async function loadPricing(packages: PackageRow[]): Promise<PricingData | null> {
  const [config, printing, booths] = await Promise.all([
    portalCall<{ kioskFlow?: { mode?: string; singlePackageId?: string | null } | null }>("GET", "/api/config/tenant"),
    portalCall<PricingData["printing"]>("GET", "/api/config/printing"),
    portalCall<{ id: string; label: string | null }[]>("GET", "/api/booths"),
  ]);
  if (!config.ok || !printing.ok || !booths.ok) return null;
  const details = await Promise.all(booths.data.map((b) => portalCall<{ packageOverrides?: Record<string, { price?: number }> }>("GET", `/api/booths/${b.id}`)));
  if (details.some((d) => !d.ok)) return null;
  return {
    mode: config.data.kioskFlow?.mode === "single" ? "single" : "standard",
    singlePackageId: config.data.kioskFlow?.singlePackageId ?? null,
    packages: packages.filter((p) => p.active).map((p) => ({ id: p.id, name: p.name, price: Number(p.price), photoCount: p.photoCount })),
    printing: printing.data,
    booths: booths.data.map((b, i) => {
      const detail = details[i];
      const prices = detail.ok ? Object.entries(detail.data.packageOverrides ?? {}).filter(([, o]) => o.price !== undefined).map(([id, o]) => [id, Number(o.price)]) : [];
      return { id: b.id, label: b.label, prices: Object.fromEntries(prices) as Record<string, number> };
    }),
  };
}

export default async function PaketPage() {
  const [packages, features] = await Promise.all([
    portalFetch<PackageRow[]>("/api/packages/all"),
    portalFetch<{ gifVideoEnabled: boolean; booths?: { id: string; label: string | null; planName: string | null; gifVideoEnabled: boolean }[] }>("/api/config/plan-features"),
  ]);
  const pricing = await loadPricing(packages);
  return (
    <div className="dash-stagger flex flex-col gap-4 pb-6 lg:gap-5">
      <PageHeader eyebrow="Kelola kiosk" title="Paket foto" intro="Paket yang tampil di layar &ldquo;Pilih paket&rdquo; semua kiosk Anda. Perubahan langsung berlaku di kiosk begitu kiosk memuat ulang data (beberapa detik)." />
      {pricing && <BoothPriceForm data={pricing} />}
      <PackageManager
        packages={packages}
        mediaLocked={!features.gifVideoEnabled}
        limitedBooths={(features.booths ?? []).filter((b) => !b.gifVideoEnabled).map((b) => `${b.label || "Booth"}${b.planName ? ` (${b.planName})` : ""}`)}
      />
    </div>
  );
}
