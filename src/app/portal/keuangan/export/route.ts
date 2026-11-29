import type { IncomeSummary, Totals } from "@/lib/financeTypes";
import { portalCall } from "@/lib/portal";
import { incomeFilters, incomeQuery } from "../filters";

export const dynamic = "force-dynamic";

// GET /portal/keuangan/export?from&to&boothId — one CSV row per WIB day.
export async function GET(req: Request) {
  const filters = incomeFilters(Object.fromEntries(new URL(req.url).searchParams));
  const result = await portalCall<IncomeSummary>("GET", `/api/finance/summary?${incomeQuery(filters)}`);
  if (!result.ok) return new Response(result.error, { status: result.status || 502 });
  const line = (label: string, t: Totals) => [label, t.qrisGateway, t.qrisManual, t.cash, t.transfer, t.other, t.refunds, t.net, t.count].join(",");
  const rows = [
    "Tanggal (WIB),QRIS gateway,QRIS kasir,Cash,Transfer,Lainnya,Refund (sudah dikurangkan),Bersih,Jumlah pembayaran",
    ...[...result.data.days].reverse().map((d) => line(d.date, d)),
    line("TOTAL", result.data.totals),
  ];
  return new Response("﻿" + rows.join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="penghasilan-${filters.from}-sd-${filters.to}.csv"`, "Cache-Control": "no-store" },
  });
}
