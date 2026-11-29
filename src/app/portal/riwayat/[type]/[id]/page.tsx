import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dash/PageHeader";
import { TransactionDetailView } from "@/components/finance/TransactionDetailView";
import type { TransactionDetail } from "@/lib/financeTypes";
import { portalCall } from "@/lib/portal";

export const dynamic = "force-dynamic";

export default async function DetailTransaksiPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  if (!["session", "order", "voucher"].includes(type) || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const result = await portalCall<TransactionDetail>("GET", `/api/finance/detail/${type}/${id}`);
  if (!result.ok) {
    if (result.status === 404) notFound();
    throw new Error(result.error);
  }
  return (
    <div className="flex flex-col gap-4 pb-6">
      <PageHeader eyebrow="Keuangan" title="Detail transaksi" />
      <TransactionDetailView data={result.data} base="/portal/riwayat" canAskDoku />
    </div>
  );
}
