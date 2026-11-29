import { notFound } from "next/navigation";
import { TransactionDetailView } from "@/components/finance/TransactionDetailView";
import { crewCall } from "@/lib/crew";
import type { TransactionDetail } from "@/lib/financeTypes";

export default async function CrewDetailPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  if (!["session", "order", "voucher"].includes(type) || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const result = await crewCall<TransactionDetail>("GET", `/api/finance/detail/${type}/${id}`);
  if (!result.ok) {
    if (result.status === 404) notFound();
    throw new Error(result.error);
  }
  return <TransactionDetailView data={result.data} base="/kru/riwayat" canAskDoku={false} />;
}
