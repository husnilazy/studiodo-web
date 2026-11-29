import { TransactionTable, filterQuery, readFilters } from "@/components/finance/TransactionTable";
import { crewCall } from "@/lib/crew";
import type { TransactionList } from "@/lib/financeTypes";

export default async function CrewHistoryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // The API limits a cashier to their own booth whatever the address says.
  const filters = { ...readFilters(await searchParams), boothId: "" };
  const result = await crewCall<TransactionList>("GET", `/api/finance/transactions?${filterQuery(filters, { pageSize: 25 })}`);
  return <TransactionTable data={result.ok ? result.data : null} filters={filters} base="/kru/riwayat" showBoothFilter={false} error={result.ok ? undefined : result.error} />;
}
