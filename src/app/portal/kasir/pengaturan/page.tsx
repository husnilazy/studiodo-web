import { CrewAccounts } from "@/components/pos/CrewAccounts";
import { PosSettingsPanel } from "@/components/pos/PosSettingsPanel";
import type { CrewAccount } from "@/lib/financeTypes";
import { portalFetch } from "@/lib/portal";
import type { PosProduct, PosSettings } from "@/lib/posTypes";

export const dynamic = "force-dynamic";

export default async function PengaturanKasirPage() {
  const [products, settings, crew, booths] = await Promise.all([
    portalFetch<PosProduct[]>("/api/pos/products"), portalFetch<PosSettings>("/api/pos/settings"),
    portalFetch<CrewAccount[]>("/api/crew"), portalFetch<{ id: string; label: string | null }[]>("/api/booths"),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <CrewAccounts crew={crew} booths={booths.map((b) => ({ id: b.id, label: b.label }))} />
      <PosSettingsPanel products={products} settings={settings} />
    </div>
  );
}
