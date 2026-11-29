import Link from "next/link";
import type { ReactNode } from "react";
import { FLAG_LABEL, dateTimeWib, methodLabel, sourceLabel, type TransactionDetail } from "@/lib/financeTypes";
import { formatRupiah } from "@/lib/format";
import { ConfirmOfflineCash, DokuCheck } from "./DetailActions";

// Everything known about one transaction, laid out for matching against the payment gateway.

const card = "rounded-[22px] bg-[var(--card)] p-5 ring-1 ring-[var(--card-edge)]";
const DETAIL_LABEL: Record<string, string> = { channel: "Channel", service: "Layanan", acquirer: "Acquirer", originalRequestId: "Request ID asli", transactionDate: "Waktu di gateway", approvalCode: "Kode persetujuan", paymentId: "Payment ID", receiptId: "Receipt ID / RRN", source: "Sumber bayar", qrId: "QR ID", confirmedAt: "Dikonfirmasi" };
const VIA: Record<string, string> = { webhook: "Notifikasi gateway", status_check: "Cek status ke gateway", cashier: "Diterima kasir", backfill: "Disusun dari data lama" };

function Rows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-2 text-[14px] md:grid-cols-2">
      {rows.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([label, value]) => (
        <div key={label} className="flex min-w-0 justify-between gap-3 border-b border-[var(--card-edge)] pb-1.5">
          <dt className="shrink-0 text-muted">{label}</dt>
          <dd className="min-w-0 select-all break-all text-right font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
const mono = (v: string | null | undefined) => (v ? <span className="font-mono text-[12.5px]">{v}</span> : null);

export function TransactionDetailView({ data, base, canAskDoku }: { data: TransactionDetail; base: string; canAskDoku: boolean }) {
  const { session, order, voucher } = data;
  return (
    <div className="flex flex-col gap-4">
      <Link href={base} className="self-start text-[13.5px] font-semibold text-accent hover:underline">← Kembali ke daftar transaksi</Link>
      {session && session.method === "offline" && session.status !== "success" && session.total > 0 && <ConfirmOfflineCash sessionId={session.id} total={session.total} />}

      <section className={card}>
        <h2 className="mb-3 font-display text-[18px] tracking-tight">Uang yang tercatat</h2>
        {data.records.length === 0 && <p className="text-[14px] text-muted">Tidak ada uang yang tercatat untuk transaksi ini{session?.method === "cash" ? " — uang kode cash dicatat saat kasir menerimanya." : "."}</p>}
        <div className="flex flex-col gap-4">
          {data.records.map((r) => (
            <div key={r.id} className="rounded-2xl bg-[var(--soft)] p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{sourceLabel(r.source)} · {methodLabel(r.method, r.provider)}</p>
                <p className="flex items-center gap-2">
                  {r.flag && <span className="rounded-full bg-[#ffe3e3] px-3 py-1 text-[11.5px] font-semibold text-[#a12626]">{FLAG_LABEL[r.flag] ?? r.flag}</span>}
                  {r.estimated && <span className="rounded-full bg-[var(--card)] px-3 py-1 text-[11.5px] font-semibold text-muted">Perkiraan</span>}
                  <span className={`font-display text-[20px] font-semibold ${r.amount < 0 ? "text-[#a12626]" : ""}`}>{formatRupiah(r.amount)}</span>
                </p>
              </div>
              <Rows rows={[
                [r.estimated ? "Waktu (perkiraan)" : "Waktu tercatat", dateTimeWib(r.paidAt)],
                ["Dikonfirmasi lewat", VIA[r.confirmedVia] ?? r.confirmedVia],
                [r.provider ? "No. invoice (cari di gateway)" : "No. transaksi", mono(r.reference)],
                ["Referensi gateway", mono(r.gatewayTxnId)],
                ...Object.entries(r.details).map(([k, v]) => [DETAIL_LABEL[k] ?? k, k === "confirmedAt" ? dateTimeWib(v) : mono(v)] as [string, ReactNode]),
                ["Kasir", r.cashier],
                ["Booth", r.booth],
              ]} />
            </div>
          ))}
        </div>
      </section>

      {session && (
        <section className={card}>
          <h2 className="mb-3 font-display text-[18px] tracking-tight">Sesi foto</h2>
          <Rows rows={[
            ["ID sesi", mono(session.id)],
            ["Dibuat", dateTimeWib(session.createdAt)],
            ["Selesai", session.completedAt ? dateTimeWib(session.completedAt) : null],
            ["Status bayar", session.status === "success" ? "Berhasil" : FLAG_LABEL[session.status] ?? session.status],
            ["Metode", methodLabel(session.method)],
            ["Total sesi", formatRupiah(session.total)],
            ["Booth", session.booth],
            ["Paket", session.packageName],
            ["Tambahan", session.extras.length ? session.extras.map((x) => `${x.name} (${formatRupiah(x.price)})`).join(", ") : null],
            ["Cetak tambahan dibayar", session.additionalPrintsPaid || null],
            ["Kode voucher", mono(session.voucherCode)],
            ["WhatsApp", session.customerWhatsapp],
            ["Email", session.customerEmail],
            ["Dibayar terlambat", session.paidLateAt ? dateTimeWib(session.paidLateAt) : null],
          ]} />
          {session.gatewayInvoices.length > 0 && (
            <div className="mt-4">
              <p className="text-[13px] text-muted">Semua invoice gateway yang pernah dibuat untuk sesi ini:</p>
              <ul className="mt-1.5 space-y-1">{session.gatewayInvoices.map((g) => <li key={g.invoice} className="select-all break-all font-mono text-[12.5px]">{g.invoice}{g.txnId ? ` · ref ${g.txnId}` : ""}</li>)}</ul>
              {canAskDoku && <DokuCheck sessionId={session.id} />}
            </div>
          )}
        </section>
      )}

      {order && (
        <section className={card}>
          <h2 className="mb-3 font-display text-[18px] tracking-tight">Transaksi kasir</h2>
          <Rows rows={[
            ["Nomor", mono(order.orderNumber)], ["Waktu", dateTimeWib(order.createdAt)], ["Kasir", order.cashier], ["Booth", order.booth ?? "Kasir pusat"], ["Metode", methodLabel(order.method)],
            ["Subtotal", formatRupiah(order.subtotal)], ["Diskon", order.discount ? formatRupiah(order.discount) : null], ["Total", formatRupiah(order.total)],
            ["Uang diterima", order.cashReceived === null ? null : formatRupiah(order.cashReceived)], ["Kembalian", order.change === null ? null : formatRupiah(order.change)],
            ["Pelanggan", order.customerName], ["WhatsApp", order.customerWhatsapp],
          ]} />
          <ul className="mt-3 space-y-1 text-[14px]">{order.items.map((i, n) => <li key={n} className="flex justify-between gap-3"><span>{i.qty}× {i.name}</span><span>{formatRupiah(i.qty * i.unitPrice)}</span></li>)}</ul>
          {data.refunds.map((r) => <p key={r.id} className="mt-2 text-[14px] text-[#a12626]">Refund {formatRupiah(r.amount)} · {dateTimeWib(r.at)} · {r.reason}</p>)}
        </section>
      )}

      {voucher && (
        <section className={card}>
          <h2 className="mb-3 font-display text-[18px] tracking-tight">{voucher.type === "cash" ? "Kode cash / invoice" : "Voucher"}</h2>
          <Rows rows={[
            ["Kode", mono(voucher.code)], ["No. invoice", mono(voucher.invoiceNumber)], ["Nilai cash", voucher.cashAmount === null ? null : formatRupiah(voucher.cashAmount)], ["Pelanggan", voucher.customerName],
            ["Dibuat oleh", voucher.createdBy], ["Dibuat", dateTimeWib(voucher.createdAt)], ["Dipakai", `${voucher.usedCount}×`], ["Berlaku di", voucher.boothScope === "all" ? "Semua booth" : "Booth tertentu"],
          ]} />
        </section>
      )}

      {data.redemptions.length > 0 && (
        <section className={card}>
          <h2 className="mb-3 font-display text-[18px] tracking-tight">Penukaran voucher</h2>
          <ul className="space-y-1.5 text-[14px]">
            {data.redemptions.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between gap-2"><span><span className="font-mono">{r.code}</span> · {r.purpose === "additional_print" ? "cetak tambahan" : "sesi"} · {r.booth ?? "booth tidak tercatat"} · {dateTimeWib(r.at)}</span><span>{formatRupiah(r.original)} − diskon {formatRupiah(r.discount)} = {formatRupiah(r.final)}</span></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
