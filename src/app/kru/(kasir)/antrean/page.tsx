import { QueueBoard } from "@/components/pos/QueueBoard";
import { crewFetch } from "@/lib/crew";
import type { PosCatalog, PosTicket } from "@/lib/posTypes";

export default async function CrewQueuePage() {
  const [tickets, catalog] = await Promise.all([crewFetch<PosTicket[]>("/api/pos/queue"), crewFetch<PosCatalog>("/api/pos/catalog")]);
  return <QueueBoard initial={tickets} booths={catalog.booths} drawer={catalog.boothId ?? ""} />;
}
