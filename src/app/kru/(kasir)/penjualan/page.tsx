import { OrdersPanel } from "@/components/pos/OrdersPanel";
import { crewFetch } from "@/lib/crew";
import type { PosCatalog, PosOrder } from "@/lib/posTypes";

export default async function CrewSalesPage() {
  const [orders, catalog] = await Promise.all([crewFetch<PosOrder[]>("/api/pos/orders?limit=100"), crewFetch<PosCatalog>("/api/pos/catalog")]);
  return <OrdersPanel crew orders={orders} report={null} hasPin={catalog.settings.hasPin} />;
}
