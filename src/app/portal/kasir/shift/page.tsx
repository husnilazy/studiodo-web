import { ShiftPanel } from "@/components/pos/ShiftPanel";
import { drawerQuery, loadCatalog } from "@/lib/drawer";
import { portalFetch } from "@/lib/portal";
import type { PosShift } from "@/lib/posTypes";

export const dynamic = "force-dynamic";

export default async function ShiftPage() {
  const { drawer } = await loadCatalog();
  const [current, history] = await Promise.all([portalFetch<PosShift | null>(`/api/pos/shifts/current${drawerQuery(drawer)}`), portalFetch<PosShift[]>("/api/pos/shifts")]);
  return <ShiftPanel key={drawer || "pusat"} current={current} boothId={drawer || null} history={history.filter((s) => s.closedAt && (s.boothId ?? "") === drawer)} />;
}
