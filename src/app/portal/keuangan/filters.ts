import { wibToday } from "@/lib/financeTypes";

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export type IncomeFilters = { from: string; to: string; boothId: string };

export function incomeFilters(sp: Params): IncomeFilters {
  const to = DAY.test(one(sp.to)) ? one(sp.to) : wibToday();
  const from = DAY.test(one(sp.from)) ? one(sp.from) : wibToday(-6);
  return { from, to, boothId: /^[0-9a-f-]{36}$/i.test(one(sp.boothId)) ? one(sp.boothId) : "" };
}

export const incomeQuery = (f: IncomeFilters) => new URLSearchParams({ from: f.from, to: f.to, ...(f.boothId ? { boothId: f.boothId } : {}) }).toString();
