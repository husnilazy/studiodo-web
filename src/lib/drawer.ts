import "server-only";
import { cookies } from "next/headers";
import { portalCall } from "./portal";
import type { PosCatalog } from "./posTypes";

// Which cash drawer the owner is working in the web cashier: a booth, or "" = the shared "kasir pusat" drawer.
export const DRAWER_COOKIE = "studiodo_drawer";
const UUID = /^[0-9a-f-]{36}$/i;

export async function getDrawer(): Promise<string> {
  const value = (await cookies()).get(DRAWER_COOKIE)?.value ?? "";
  return UUID.test(value) ? value : "";
}

export const drawerQuery = (drawer: string) => (drawer ? `?boothId=${drawer}` : "");

/** The catalog for the chosen drawer; a remembered booth that no longer exists falls back to the shared drawer. */
export async function loadCatalog(): Promise<{ catalog: PosCatalog; drawer: string }> {
  const drawer = await getDrawer();
  let result = await portalCall<PosCatalog>("GET", `/api/pos/catalog${drawerQuery(drawer)}`);
  if (!result.ok && drawer && result.status === 404) result = await portalCall<PosCatalog>("GET", "/api/pos/catalog");
  if (!result.ok) throw new Error(result.error);
  return { catalog: result.data, drawer: result.data.boothId ?? "" };
}
