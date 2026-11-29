"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ActionResult } from "@/lib/portalTypes";
import { posAction } from "@/app/portal/kasir/actions";

export type PosCall = <T = unknown>(method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE", path: string, body?: unknown) => Promise<ActionResult<T>>;
type PosEnv = { call: PosCall; /** Where this person's pages live: "/portal/kasir" (owner) or "/kru" (cashier). */ home: string; receipt: string };

const OWNER: PosEnv = { call: posAction, home: "/portal/kasir", receipt: "/struk-kasir" };
const Ctx = createContext<PosEnv>(OWNER);
export const usePos = () => useContext(Ctx);

/** The cashier pages wrap their screens in this: it sends every request with the cashier's own session instead of the owner's. */
export function CrewPosProvider({ action, children }: { action: PosCall; children: ReactNode }) {
  return <Ctx.Provider value={{ call: action, home: "/kru", receipt: "/kru/struk" }}>{children}</Ctx.Provider>;
}
