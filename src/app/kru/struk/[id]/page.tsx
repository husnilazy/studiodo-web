import { notFound } from "next/navigation";
import { ReceiptView } from "@/components/pos/ReceiptView";
import { crewFetch } from "@/lib/crew";
import type { PosOrderDetail } from "@/lib/posTypes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Struk", robots: { index: false, follow: false } };

export default async function CrewReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  return <ReceiptView o={await crewFetch<PosOrderDetail>(`/api/pos/orders/${id}`)} />;
}
