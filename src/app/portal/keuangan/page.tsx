import Link from "next/link";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/dash/PageHeader";
import { boothName, wibToday, type IncomeSummary, type Totals } from "@/lib/financeTypes";
import { formatRupiah } from "@/lib/format";
import { portalCall } from "@/lib/portal";
import { incomeFilters, incomeQuery } from "./filters";

export const dynamic = "force-dynamic";

const input = "h-10 rounded-full border-0 bg-[var(--soft)] px-4 text-[13.5px] text-foreground outline-none focus:ring-2 focus:ring-accent/40";
const card = "rounded-[22px] bg-[var(--card)] ring-1 ring-[var(--card-edge)]";
const COLUMNS: { key: keyof Totals; label: string }[] = [
  { key: "qrisGateway", label: "QRIS gateway" }, { key: "qrisManual", label: "QRIS kasir" }, { key: "cash", label: "Cash" }, { key: "transfer", label: "Transfer" }, { key: "other", label: "Lainnya" },
];

function Stat({ label, value, note, strong }: { label: string; value: number; note: string; strong?: boolean }) {
  return (
    <div className={`${card} p-4 ${strong ? "ring-2 !ring-accent/40" : ""}`}>
      <div className="text-[12px] text-muted">{label}</div>
      <div className="mt-1 font-display text-[24px] font-semibold tracking-tight tabular-nums">{formatRupiah(value)}</div>
      <div className="text-[12px] leading-snug text-muted">{note}</div>
    </div>
  );
}

function Breakdown({ title, first, rows }: { title: string; first: string; rows: (Totals & { key: string; name: string; href?: string })[] }) {
  const visible = COLUMNS.filter((c) => c.key === "qrisGateway" || c.key === "cash" || rows.some((r) => r[c.key] !== 0));
  return (
    <section className={`${card} p-5`}>
      <h2 className="font-display text-[18px] tracking-tight">{title}</h2>
      <div className="dash-scroll mt-2 overflow-x-auto">
        <table className="w-full min-w-[600px] text-[14px]">
          <thead className="text-[11.5px] uppercase tracking-wider text-muted"><tr><th className="py-2 pr-3 text-left font-semibold">{first}</th>{visible.map((c) => <th key={c.key} className="px-3 py-2 text-right font-semibold">{c.label}</th>)}<th className="px-3 py-2 text-right font-semibold">Refund</th><th className="py-2 pl-3 text-right font-semibold">Bersih</th></tr></thead>
          <tbody className="divide-y divide-[var(--card-edge)]">
            {rows.map((r) => (
              <tr key={r.key} className="hover:bg-[var(--soft)]">
                <td className="py-2.5 pr-3 font-medium">{r.href ? <Link href={r.href} className="hover:text-accent">{r.name}</Link> : r.name}</td>
                {visible.map((c) => <td key={c.key} className={`px-3 text-right tabular-nums ${r[c.key] ? "" : "text-muted opacity-50"}`}>{formatRupiah(r[c.key])}</td>)}
                <td className={`px-3 text-right tabular-nums ${r.refunds ? "text-[#a12626]" : "text-muted opacity-50"}`}>{formatRupiah(r.refunds)}</td>
                <td className="pl-3 text-right font-semibold tabular-nums">{formatRupiah(r.net)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-6 text-center text-[13.5px] text-muted">Belum ada uang pada rentang ini.</p>}
      </div>
    </section>
  );
}

export default async function KeuanganPage({ searchParams }: PageProps<"/portal/keuangan">) {
  const filters = incomeFilters(await searchParams);
  const result = await portalCall<IncomeSummary>("GET", `/api/finance/summary?${incomeQuery(filters)}`);
  const data = result.ok ? result.data : null;
  const presets: [string, string, string][] = [
    ["Hari ini", wibToday(), wibToday()], ["Kemarin", wibToday(-1), wibToday(-1)], ["7 hari", wibToday(-6), wibToday()], ["30 hari", wibToday(-29), wibToday()], ["Bulan ini", `${wibToday().slice(0, 8)}01`, wibToday()],
  ];
  const history = (extra: Record<string, string>) => `/portal/riwayat?${new URLSearchParams({ from: filters.from, to: filters.to, ...(filters.boothId ? { boothId: filters.boothId } : {}), ...extra })}`;

  return (
    <div className="dash-stagger flex flex-col gap-4 pb-6">
      <PageHeader
        eyebrow="Keuangan" title="Penghasilan harian" intro="Uang masuk per hari (WIB), per booth, dan per kasir, dengan QRIS dan cash dipisah."
        actions={<><Link href={history({})} className="btn px-5 py-2.5 text-[13.5px]">Lihat transaksinya</Link><a href={`/portal/keuangan/export?${incomeQuery(filters)}`} className="btn inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px]"><Icon name="download" className="h-4 w-4" />Unduh CSV</a></>}
      />
      <div className="flex flex-wrap items-center gap-2">
        {presets.map(([label, from, to]) => {
          const on = filters.from === from && filters.to === to;
          return <Link key={label} href={`/portal/keuangan?${incomeQuery({ from, to, boothId: filters.boothId })}`} className={`rounded-full px-4 py-2 text-[13.5px] font-semibold ${on ? "bg-[var(--ink)] text-white" : "bg-[var(--card)] text-muted ring-1 ring-[var(--card-edge)]"}`}>{label}</Link>;
        })}
        <form method="get" className="flex flex-wrap items-center gap-2">
          <input type="date" name="from" defaultValue={filters.from} aria-label="Dari tanggal" className={input} />
          <input type="date" name="to" defaultValue={filters.to} aria-label="Sampai tanggal" className={input} />
          <select name="boothId" defaultValue={filters.boothId} aria-label="Booth" className={input}><option value="">Semua booth</option>{(data?.boothOptions ?? []).map((b) => <option key={b.id} value={b.id}>{boothName(b)}</option>)}</select>
          <button type="submit" className="btn btn-primary px-5 py-2.5 text-[13.5px]">Terapkan</button>
        </form>
      </div>

      {!result.ok && <p role="alert" className="rounded-2xl bg-[#ffe3e3] px-4 py-3 text-[14px] text-[#a12626]">{result.error}</p>}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat strong label="Uang masuk bersih" value={data.totals.net} note={`${data.totals.count} pembayaran${data.totals.refunds ? ` · refund ${formatRupiah(data.totals.refunds)}` : ""}`} />
            <Stat label="QRIS gateway" value={data.totals.qrisGateway} note="Dikonfirmasi DOKU / Xendit — cocokkan dengan gateway" />
            <Stat label="Cash" value={data.totals.cash} note="Diterima kasir — cocokkan dengan uang di laci" />
            <Stat label="QRIS kasir + transfer" value={data.totals.qrisManual + data.totals.transfer} note="Dicatat manual — cocokkan dengan mutasi rekening" />
          </div>
          {data.activity.offlinePending.count > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-[#fff3d6] px-5 py-4 text-[14px] text-[#5c4400]">
              <p><b>{data.activity.offlinePending.count} sesi offline</b> ({formatRupiah(data.activity.offlinePending.amount)}) belum dihitung. Konfirmasi dulu bahwa uang cashnya sudah diterima.</p>
              <Link href={history({ kind: "offline" })} className="btn btn-primary px-5 py-2.5 text-[13.5px]">Periksa</Link>
            </div>
          )}
          {(data.review.duplicate.count > 0 || data.review.underpaid.count > 0) && (
            <div className="rounded-[22px] bg-[#fff3d6] px-5 py-4 text-[14px] text-[#5c4400]">
              <p className="font-semibold">Perlu dicek</p>
              {data.review.duplicate.count > 0 && <p>{data.review.duplicate.count} pembayaran ganda ({formatRupiah(data.review.duplicate.amount)}) — sudah ikut dihitung; hubungi pelanggan bila perlu dikembalikan.</p>}
              {data.review.underpaid.count > 0 && <p>{data.review.underpaid.count} pembayaran kurang ({formatRupiah(data.review.underpaid.amount)}) — uang masuk, tetapi sesinya tidak dilunaskan.</p>}
            </div>
          )}
          {(data.review.estimated.count > 0 || data.review.sandbox.count > 0) && (
            <p className="text-[12.5px] text-muted">
              {data.review.estimated.count > 0 && `${data.review.estimated.count} baris (${formatRupiah(data.review.estimated.amount)}) disusun dari data lama, jadi waktu dan metodenya perkiraan. `}
              {data.review.sandbox.count > 0 && `${data.review.sandbox.count} pembayaran uji coba (${formatRupiah(data.review.sandbox.amount)}) tidak ikut dihitung.`}
            </p>
          )}
          <Breakdown title="Per hari (WIB)" first="Tanggal" rows={data.days.filter((d) => data.days.length <= 7 || d.count > 0 || d.refunds > 0).map((d) => ({ ...d, key: d.date, name: new Date(`${d.date}T12:00:00+07:00`).toLocaleDateString("id-ID", { weekday: "short", day: "2-digit", month: "short", timeZone: "Asia/Jakarta" }), href: history({ from: d.date, to: d.date }) }))} />
          <Breakdown title="Per booth" first="Booth" rows={data.booths.map((b) => ({ ...b, key: b.boothId ?? "none", name: b.label }))} />
          <Breakdown title="Diterima per kasir" first="Kasir" rows={data.cashiers.map((c) => ({ ...c, key: c.name }))} />
          <section className={`${card} p-5`}>
            <h2 className="font-display text-[18px] tracking-tight">Aktivitas tanpa uang baru</h2>
            <p className="mt-1 text-[14px] text-muted">{data.activity.paidSessions} sesi jalan · {data.activity.cashCodeSessions} memakai kode cash (uangnya sudah dicatat di kasir) · {data.activity.freeVoucherSessions} gratis dengan voucher · {data.activity.eventSessions} sesi event · {data.activity.voucherRedemptions} penukaran voucher, total diskon {formatRupiah(data.activity.discountGiven)}.</p>
          </section>
        </>
      )}
    </div>
  );
}
