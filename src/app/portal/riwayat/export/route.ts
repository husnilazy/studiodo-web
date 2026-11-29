import { filterQuery, readFilters, statusOf } from "@/components/finance/TransactionTable";
import { dateTimeWib, methodLabel, sourceLabel, type TransactionList } from "@/lib/financeTypes";
import { portalCall } from "@/lib/portal";

export const dynamic = "force-dynamic";

const cell = (v: string | number | null) => {
  let s = String(v ?? "");
  if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; // neutralise spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

// GET /portal/riwayat/export?from&to&boothId&method&kind&q — CSV of every row matching the filters.
export async function GET(req: Request) {
  const filters = readFilters(Object.fromEntries(new URL(req.url).searchParams));
  const rows: string[] = [["Waktu", "Status", "Sumber", "Metode", "Nominal", "Booth", "Kasir", "No. invoice", "Referensi gateway", "Kode voucher", "Perkiraan", "ID"].map(cell).join(",")];
  for (let page = 1, seen = 0; page < 50; page += 1) {
    const result = await portalCall<TransactionList>("GET", `/api/finance/transactions?${filterQuery(filters, { page, pageSize: 5000 })}`);
    if (!result.ok) return new Response(result.error, { status: result.status || 502 });
    for (const i of result.data.items) {
      rows.push([dateTimeWib(i.at), statusOf(i).label, sourceLabel(i.source), methodLabel(i.method, i.provider), i.amount, i.boothLabel, i.cashier, i.reference, i.gatewayTxnId, i.voucherCode, i.estimated ? "ya" : "", i.id].map(cell).join(","));
    }
    seen += result.data.items.length;
    if (seen >= result.data.total || result.data.items.length === 0) break;
  }
  return new Response("﻿" + rows.join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="transaksi-${filters.from}-sd-${filters.to}.csv"`, "Cache-Control": "no-store" },
  });
}
