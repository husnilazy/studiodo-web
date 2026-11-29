import { PosTerminal } from "@/components/pos/PosTerminal";
import { loadCatalog } from "@/lib/drawer";

export const dynamic = "force-dynamic";

export default async function KasirPage() {
  const { catalog, drawer } = await loadCatalog();
  // A new key per drawer: the cart and form never carry over to another booth's drawer.
  return <PosTerminal key={drawer || "pusat"} catalog={catalog} />;
}
