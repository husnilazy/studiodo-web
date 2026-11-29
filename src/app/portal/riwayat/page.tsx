import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/dash/PageHeader";
import { TransactionTable, filterQuery, readFilters } from "@/components/finance/TransactionTable";
import type { TransactionList } from "@/lib/financeTypes";
import { portalCall } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function RiwayatPage({ searchParams }: PageProps<"/portal/riwayat">) {
  const filters = readFilters(await searchParams);
  const result = await portalCall<TransactionList>("GET", `/api/finance/transactions?${filterQuery(filters, { pageSize: 25 })}`);
  return (
    <div className="dash-stagger flex flex-col gap-4 pb-6">
      <PageHeader
        eyebrow="Keuangan" title="Riwayat transaksi"
        intro="Uang masuk dan keluar, dari kiosk maupun kasir. Klik satu baris untuk melihat detail dan mencocokkannya dengan gateway."
        actions={<a href={`/portal/riwayat/export?${filterQuery(filters, { page: 1 })}`} className="btn inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px]"><Icon name="download" className="h-4 w-4" />Unduh CSV</a>}
      />
      <TransactionTable data={result.ok ? result.data : null} filters={filters} base="/portal/riwayat" showBoothFilter error={result.ok ? undefined : result.error} />
    </div>
  );
}
