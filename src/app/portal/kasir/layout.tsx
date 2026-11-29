import type { ReactNode } from "react";
import { PageHeader } from "@/components/dash/PageHeader";
import { DrawerSelect } from "@/components/pos/DrawerSelect";
import { KasirTabs } from "@/components/pos/KasirTabs";
import { loadCatalog } from "@/lib/drawer";

export default async function KasirLayout({ children }: { children: ReactNode }) {
  const { catalog, drawer } = await loadCatalog();
  return (
    <div className="flex min-h-0 flex-col gap-4 pb-6 lg:pb-0">
      <PageHeader eyebrow="Kasir" title="Kasir & antrian" intro="Terima pembayaran, kelola antrian, tutup shift dengan hitung kas, dan refund dengan PIN supervisor. Setiap booth punya laci kas sendiri." actions={<DrawerSelect drawer={drawer} booths={catalog.booths} />} />
      <KasirTabs />
      {children}
    </div>
  );
}
