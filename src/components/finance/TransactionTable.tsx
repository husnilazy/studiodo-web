import Link from "next/link";
import { formatRupiah } from "@/lib/format";
import { FLAG_LABEL, boothName, dateTimeWib, methodLabel, sourceLabel, wibToday, type TransactionItem, type TransactionList } from "@/lib/financeTypes";

// The transaction history (money book), used by the owner and by cashiers. Server-rendered: filters are a plain GET form.

const input = "h-10 rounded-full border-0 bg-[var(--soft)] px-4 text-[13.5px] text-foreground outline-none focus:ring-2 focus:ring-accent/40";
const tone = { ok: "bg-[#dff7ec] text-[#0f6b45]", warn: "bg-[#fff3d6] text-[#7a5a00]", bad: "bg-[#ffe3e3] text-[#a12626]", mute: "bg-[var(--soft)] text-muted" };

export type TransactionFilters = { from: string; to: string; boothId: string; method: string; kind: string; q: string; page: number };

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function readFilters(sp: Params): TransactionFilters {
  const to = DAY.test(one(sp.to)) ? one(sp.to) : wibToday();
  const from = DAY.test(one(sp.from)) ? one(sp.from) : wibToday(-6);
  return { from, to, boothId: one(sp.boothId), method: one(sp.method), kind: one(sp.kind), q: one(sp.q).slice(0, 80), page: Math.max(1, Number(one(sp.page)) || 1) };
}

export function filterQuery(f: TransactionFilters, extra: Record<string, string | number> = {}) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...f, ...extra })) if (v !== "" && v !== undefined) q.set(k, String(v));
  return q.toString();
}

export function statusOf(item: TransactionItem): { label: string; tone: keyof typeof tone } {
  if (item.kind === "offline") return { label: "Tunggu konfirmasi cash", tone: "warn" };
  if (item.flag) return { label: FLAG_LABEL[item.flag] ?? item.flag, tone: item.kind === "unpaid" ? "warn" : item.flag === "sandbox" ? "mute" : "bad" };
  if (item.kind === "refund") return { label: "Refund", tone: "bad" };
  if (item.kind === "free") return { label: "Tanpa uang baru", tone: "mute" };
  return { label: "Berhasil", tone: "ok" };
}

export function TransactionTable({ data, filters, base, showBoothFilter, error }: { data: TransactionList | null; filters: TransactionFilters; base: string; showBoothFilter: boolean; error?: string }) {
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const link = (page: number) => `${base}?${filterQuery(filters, { page })}`;
  return (
    <section className="glass rounded-[22px]">
      <form method="get" className="flex flex-wrap items-center gap-2.5 border-b border-[var(--card-edge)] px-4 py-3 md:px-5">
        <label className="flex items-center gap-2 text-[13px] text-muted">Dari <input type="date" name="from" defaultValue={filters.from} className={input} /></label>
        <label className="flex items-center gap-2 text-[13px] text-muted">Sampai <input type="date" name="to" defaultValue={filters.to} className={input} /></label>
        {showBoothFilter && (
          <select name="boothId" defaultValue={filters.boothId} aria-label="Booth" className={input}>
            <option value="">Semua booth</option>
            {(data?.boothOptions ?? []).map((b) => <option key={b.id} value={b.id}>{boothName(b)}</option>)}
          </select>
        )}
        <select name="method" defaultValue={filters.method} aria-label="Metode" className={input}>
          <option value="">Semua metode</option><option value="qris">QRIS</option><option value="cash">Cash</option><option value="transfer">Transfer</option><option value="voucher">Voucher</option><option value="cash_code">Kode cash</option>
        </select>
        <select name="kind" defaultValue={filters.kind} aria-label="Tampilkan" className={input}>
          <option value="">Semua transaksi</option><option value="money">Hanya uang masuk</option><option value="refund">Refund</option><option value="free">Tanpa uang baru</option><option value="unpaid">QRIS belum lunas</option><option value="offline">Offline, tunggu konfirmasi</option>
        </select>
        <input name="q" defaultValue={filters.q} placeholder="No. invoice, referensi, kode, nominal…" aria-label="Cari" className={`${input} min-w-[220px] flex-1`} />
        <button type="submit" className="btn btn-primary px-5 py-2.5 text-[13.5px]">Terapkan</button>
        <Link href={base} className="px-2 text-[13px] text-muted underline underline-offset-4">Reset</Link>
      </form>

      {error && <p role="alert" className="m-4 rounded-2xl bg-[#ffe3e3] px-4 py-3 text-[13.5px] text-[#a12626]">{error}</p>}
      {data && (
        <div className="flex flex-wrap justify-between gap-2 px-5 pt-3 text-[13px] text-muted">
          <span>{data.total} baris</span>
          {filters.kind !== "unpaid" && filters.kind !== "offline" && <span>Jumlah uang sesuai filter: <b className="text-foreground">{formatRupiah(data.sum)}</b></span>}
        </div>
      )}
      <div className="dash-scroll overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-[14px]">
          <thead className="text-[11.5px] uppercase tracking-wider text-muted">
            <tr><th className="py-3 pl-5 pr-4 font-semibold">Waktu</th><th className="pr-4 font-semibold">Transaksi</th><th className="pr-4 font-semibold">Booth</th><th className="pr-4 font-semibold">Referensi</th><th className="pr-4 font-semibold">Status</th><th className="pr-5 text-right font-semibold">Nominal</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--card-edge)]">
            {(data?.items ?? []).map((item) => {
              const href = `${base}/${item.type}/${item.id}`;
              const st = statusOf(item);
              return (
                <tr key={item.key} className="transition-colors hover:bg-[var(--soft)]">
                  <td className="whitespace-nowrap py-3 pl-5 pr-4 text-muted"><Link href={href} className="hover:text-accent">{dateTimeWib(item.at)}{item.estimated ? " *" : ""}</Link></td>
                  <td className="pr-4"><Link href={href} className="block font-semibold hover:text-accent">{methodLabel(item.method, item.provider)}</Link><span className="text-[12.5px] text-muted">{sourceLabel(item.source)}{item.cashier ? ` · ${item.cashier}` : ""}</span></td>
                  <td className="pr-4 text-muted">{item.boothLabel ?? "-"}</td>
                  <td className="max-w-[220px] truncate pr-4 font-mono text-[12px] text-muted">{item.reference ?? item.voucherCode ?? "-"}</td>
                  <td className="pr-4"><span className={`whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] font-semibold ${tone[st.tone]}`}>{st.label}</span></td>
                  <td className={`pr-5 text-right font-semibold tabular-nums ${item.amount < 0 ? "text-[#a12626]" : item.kind === "unpaid" || item.kind === "offline" ? "text-muted" : ""}`}>{formatRupiah(item.amount)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {data && data.items.length === 0 && <p className="p-8 text-center text-[14px] text-muted">Tidak ada transaksi untuk filter ini.</p>}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[var(--card-edge)] px-5 py-3 text-[13px]">
        <span className="text-muted">Halaman {filters.page} dari {pages} · * = waktu perkiraan (data lama)</span>
        <div className="flex gap-2">
          {filters.page > 1 && <Link href={link(filters.page - 1)} className="btn px-4 py-2">Sebelumnya</Link>}
          {filters.page < pages && <Link href={link(filters.page + 1)} className="btn px-4 py-2">Berikutnya</Link>}
        </div>
      </div>
    </section>
  );
}
