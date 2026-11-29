"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/Spinner";
import { savePricingAction } from "@/app/portal/paket/pricing";
import { boothName } from "@/lib/financeTypes";
import { formatRupiah } from "@/lib/format";

const field = "mt-1.5 h-11 w-full rounded-2xl border-0 bg-[var(--soft)] px-4 text-[14.5px] font-normal text-foreground outline-none focus:ring-2 focus:ring-accent/40 disabled:opacity-50";
const NEW = "__new";
const digits = (v: string) => v.replace(/\D/g, "");

export type PricingData = {
  mode: "single" | "standard";
  singlePackageId: string | null;
  packages: { id: string; name: string; price: number; photoCount: number }[];
  /** Each booth with its own price per package id (only the packages it overrides). */
  booths: { id: string; label: string | null; prices: Record<string, number> }[];
  printing: { enabled: boolean; label: string; price: number; max: number };
};

export function BoothPriceForm({ data }: { data: PricingData }) {
  const router = useRouter();
  const initial = data.packages.find((p) => p.id === data.singlePackageId) ?? data.packages[0];
  const pricesOf = (id: string) => Object.fromEntries(data.booths.map((b) => [b.id, b.prices[id] === undefined ? "" : String(b.prices[id])]));
  const [mode, setMode] = useState(data.mode);
  const [packageId, setPackageId] = useState(initial?.id ?? NEW);
  const [price, setPrice] = useState(initial ? String(Math.round(initial.price)) : "");
  const [photoCount, setPhotoCount] = useState(String(initial?.photoCount ?? 4));
  const [boothPrices, setBoothPrices] = useState<Record<string, string>>(pricesOf(initial?.id ?? NEW));
  const [printing, setPrinting] = useState({ enabled: data.printing.enabled, label: data.printing.label, price: String(Math.round(data.printing.price)), max: String(data.printing.max) });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const choose = (id: string) => {
    const p = data.packages.find((x) => x.id === id);
    setPackageId(id);
    setPrice(p ? String(Math.round(p.price)) : "");
    setPhotoCount(String(p?.photoCount ?? 4));
    setBoothPrices(pricesOf(id));
  };

  const save = () => {
    const pkg = data.packages.find((p) => p.id === packageId);
    if (mode === "single" && pkg && (Number(price) !== Math.round(pkg.price) || Number(photoCount) !== pkg.photoCount)
      && !window.confirm(`Paket “${pkg.name}” akan diubah menjadi ${formatRupiah(Number(price))} dengan ${photoCount} foto di semua tempat yang memakainya. Lanjutkan?`)) return;
    setMessage(null);
    const saved = pricesOf(packageId);
    const changed = Object.fromEntries(Object.entries(boothPrices).filter(([id, v]) => packageId === NEW || v !== saved[id]).map(([id, v]) => [id, v === "" ? null : Number(v)]));
    start(async () => {
      const r = await savePricingAction({
        mode, packageId: packageId === NEW ? null : packageId, price: Number(price), photoCount: Number(photoCount), boothPrices: changed,
        printing: { enabled: printing.enabled, label: printing.label, price: Number(printing.price) || 0, max: Number(printing.max) || 5 },
      });
      if (r.ok && r.data.packageId) setPackageId(r.data.packageId);
      setMessage(r.ok ? { ok: true, text: "Harga tersimpan. Kiosk memakai harga baru saat memuat ulang layar paket." } : { ok: false, text: r.error });
      router.refresh();
    });
  };

  const pill = (on: boolean) => `rounded-full px-4 py-2 text-[13.5px] font-semibold ${on ? "bg-[var(--ink)] text-white" : "text-muted"}`;
  return (
    <section className="rounded-[22px] bg-[var(--card)] p-6 ring-1 ring-[var(--card-edge)]">
      <h2 className="font-display text-[20px] tracking-tight">Harga photobooth</h2>
      <div className="mt-3 inline-flex flex-wrap rounded-full bg-[var(--soft)] p-1">
        <button type="button" aria-pressed={mode === "single"} className={pill(mode === "single")} onClick={() => setMode("single")}>Satu harga (tanpa pilih paket)</button>
        <button type="button" aria-pressed={mode === "standard"} className={pill(mode === "standard")} onClick={() => setMode("standard")}>Pelanggan memilih paket</button>
      </div>
      <p className="mt-2 text-[13.5px] text-muted">{mode === "single" ? (printing.enabled ? "Pelanggan langsung melihat halaman “tambah cetak foto”; harga dasarnya sudah terisi." : "Cetak tambahan sedang mati, jadi pelanggan langsung lanjut ke pembayaran.") : "Kiosk menampilkan daftar paket aktif di bawah."}</p>

      {mode === "single" && (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="text-[13px] font-semibold">Harga dasar (Rp)<input className={field} inputMode="numeric" value={price} onChange={(e) => setPrice(digits(e.target.value))} placeholder="30000" /></label>
            <label className="text-[13px] font-semibold">Jumlah foto<input className={field} inputMode="numeric" value={photoCount} onChange={(e) => setPhotoCount(digits(e.target.value).slice(0, 2))} /></label>
            <label className="text-[13px] font-semibold">Isi paket diambil dari
              <select className={field} value={packageId} onChange={(e) => choose(e.target.value)}>{data.packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}{packageId !== NEW && !data.packages.some((p) => p.id === packageId) && <option value={packageId}>Photobooth</option>}<option value={NEW}>+ Buat paket baru “Photobooth”</option></select>
            </label>
          </div>
          {data.booths.length > 0 && (
            <div className="mt-4">
              <p className="text-[13.5px] font-semibold">Harga khusus per booth <span className="font-normal text-muted">(kosongkan = ikut harga dasar)</span></p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {data.booths.map((b) => (
                  <label key={b.id} className="flex items-center gap-3 rounded-2xl bg-[var(--soft)] px-4 py-2.5 text-[13.5px]">
                    <span className="min-w-0 flex-1 truncate">{boothName(b)}</span>
                    <input className="h-10 w-[140px] rounded-xl border-0 bg-[var(--card)] px-3 text-[14px] outline-none focus:ring-2 focus:ring-accent/40" inputMode="numeric" aria-label={`Harga ${boothName(b)}`} placeholder={price || "ikut dasar"} value={boothPrices[b.id] ?? ""} onChange={(e) => setBoothPrices({ ...boothPrices, [b.id]: digits(e.target.value) })} />
                  </label>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className="mt-4 border-t border-[var(--card-edge)] pt-4">
        <label className="flex items-center gap-2.5 text-[13.5px] font-semibold"><input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={printing.enabled} onChange={(e) => setPrinting({ ...printing, enabled: e.target.checked })} />Jual cetak tambahan</label>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <label className="text-[13px] font-semibold">Nama di layar<input className={field} disabled={!printing.enabled} value={printing.label} onChange={(e) => setPrinting({ ...printing, label: e.target.value })} /></label>
          <label className="text-[13px] font-semibold">Harga per lembar (Rp)<input className={field} disabled={!printing.enabled} inputMode="numeric" value={printing.price} onChange={(e) => setPrinting({ ...printing, price: digits(e.target.value) })} /></label>
          <label className="text-[13px] font-semibold">Maksimal lembar<input className={field} disabled={!printing.enabled} inputMode="numeric" value={printing.max} onChange={(e) => setPrinting({ ...printing, max: digits(e.target.value).slice(0, 2) })} /></label>
        </div>
      </div>

      {message && <p role={message.ok ? "status" : "alert"} className={`mt-3 text-[13.5px] ${message.ok ? "text-[#0f6b45]" : "text-[#a12626]"}`}>{message.text}</p>}
      <button type="button" disabled={pending || (mode === "single" && (price === "" || !Number(photoCount)))} onClick={save} className="btn btn-primary mt-4 px-7 py-3 text-[14.5px] disabled:opacity-50">{pending && <Spinner />}Simpan harga</button>
    </section>
  );
}
