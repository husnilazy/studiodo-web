import { ReceiptView } from "@/components/pos/ReceiptView";
import { portalFetch } from "@/lib/portal";
import type { PosOrderDetail } from "@/lib/posTypes";

export const dynamic = "force-dynamic";
export const metadata = { title: "Struk", robots: { index: false, follow: false } };

export default async function StrukPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReceiptView o={await portalFetch<PosOrderDetail>(`/api/pos/orders/${id}`)} />;
}
