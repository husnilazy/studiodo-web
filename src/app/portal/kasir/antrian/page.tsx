import { QueueBoard } from "@/components/pos/QueueBoard";
import { loadCatalog } from "@/lib/drawer";
import { portalFetch } from "@/lib/portal";
import type { PosTicket } from "@/lib/posTypes";

export const dynamic = "force-dynamic";

export default async function AntrianPage() {
  const [tickets, { catalog, drawer }] = await Promise.all([portalFetch<PosTicket[]>("/api/pos/queue"), loadCatalog()]);
  return <QueueBoard key={drawer || "pusat"} initial={tickets} booths={catalog.booths} drawer={drawer} />;
}
