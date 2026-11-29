import { ShiftPanel } from "@/components/pos/ShiftPanel";
import { crewFetch } from "@/lib/crew";
import type { PosShift } from "@/lib/posTypes";

export default async function CrewShiftPage() {
  const [current, history] = await Promise.all([crewFetch<PosShift | null>("/api/pos/shifts/current"), crewFetch<PosShift[]>("/api/pos/shifts")]);
  return <ShiftPanel current={current} history={history.filter((s) => s.closedAt)} />;
}
