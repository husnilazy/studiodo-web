import { PosTerminal } from "@/components/pos/PosTerminal";
import { crewFetch } from "@/lib/crew";
import type { PosCatalog } from "@/lib/posTypes";

export default async function CrewSellPage() {
  return <PosTerminal catalog={await crewFetch<PosCatalog>("/api/pos/catalog")} />;
}
