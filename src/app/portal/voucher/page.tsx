import { VoucherManager } from "@/components/VoucherManager";
import { PageHeader } from "@/components/dash/PageHeader";
import { portalFetch } from "@/lib/portal";
import type { BoothOption } from "@/lib/financeTypes";
import type { VoucherRow } from "@/lib/portalTypes";

export const dynamic = "force-dynamic";

export default async function VoucherPage() {
  const [vouchers, report, booths] = await Promise.all([
    portalFetch<VoucherRow[]>("/api/vouchers"),
    portalFetch<{ summary: { totalRedemptions: number; totalDiscountGiven: number; totalRevenueAfterDiscount: number } }>("/api/vouchers/report?limit=1"),
    portalFetch<BoothOption[]>("/api/booths"),
  ]);
  return (
    <div className="fit-page dash-stagger pb-6 lg:pb-0">
      <PageHeader eyebrow="Kelola kiosk" title="Voucher" intro="Kode diskon atau gratis untuk layar pembayaran kiosk. Bisa berlaku di semua booth atau hanya booth tertentu. Invoice cash dibuat di menu Kasir." />
      {/* Cash codes are sales, not promotions: they live in the cashier. */}
      <VoucherManager vouchers={vouchers.filter((v) => v.voucherType !== "cash")} booths={booths.map((b) => ({ id: b.id, label: b.label }))} report={report.summary} />
    </div>
  );
}
