"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/Spinner";
import { createCrewAction, deleteCrewAction, updateCrewAction } from "@/app/portal/kasir/crew";
import { boothName, dateTimeWib, type BoothOption, type CrewAccount } from "@/lib/financeTypes";

const field = "h-11 w-full rounded-2xl border-0 bg-[var(--soft)] px-4 text-[14.5px] text-foreground outline-none focus:ring-2 focus:ring-accent/40";
const pill = "rounded-full bg-[var(--card)] px-3.5 py-2 text-[12.5px] font-semibold text-muted ring-1 ring-[var(--card-edge)] hover:text-foreground disabled:opacity-50";
const EMPTY = { name: "", login: "", password: "", kioskKeyId: "" };

export function CrewAccounts({ crew, booths }: { crew: CrewAccount[]; booths: BoothOption[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, after?: () => void) => {
    setError(null);
    start(async () => { const r = await fn(); if (!r.ok) return setError(r.error ?? "Gagal"); after?.(); router.refresh(); });
  };
  return (
    <section className="rounded-[22px] bg-[var(--card)] p-6 ring-1 ring-[var(--card-edge)]">
      <h2 className="font-display text-[20px] tracking-tight">Akun kasir / crew</h2>
      <p className="mt-1 text-[13.5px] leading-relaxed text-muted">Crew masuk dengan akunnya sendiri di aplikasi (“Masuk sebagai kasir”) atau di web lewat <Link href="/kru" className="font-semibold text-accent">/kru</Link>. Mereka hanya bisa memakai kasir dan melihat transaksi booth tempatnya bertugas.</p>
      <ul className="mt-4 flex flex-col gap-2">
        {crew.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[var(--soft)] px-4 py-3">
            <div className="min-w-[180px] flex-1"><p className="text-[14px] font-semibold">{c.name} <span className="font-normal text-muted">· {c.login}</span></p><p className="text-[12px] text-muted">{c.lastLoginAt ? `Terakhir masuk ${dateTimeWib(c.lastLoginAt)}` : "Belum pernah masuk"}</p></div>
            <select aria-label={`Booth ${c.name}`} className="h-10 rounded-full border-0 bg-[var(--card)] px-4 text-[13px] ring-1 ring-[var(--card-edge)]" value={c.kioskKeyId ?? ""} disabled={pending} onChange={(e) => e.target.value && run(() => updateCrewAction(c.id, { kioskKeyId: e.target.value }))}>
              {!booths.some((b) => b.id === c.kioskKeyId) && <option value={c.kioskKeyId ?? ""}>Belum ada booth</option>}
              {booths.map((b) => <option key={b.id} value={b.id}>{boothName(b)}</option>)}
            </select>
            <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${c.active ? "bg-[#dff7ec] text-[#0f6b45]" : "bg-[var(--card)] text-muted"}`}>{c.active ? "Aktif" : "Nonaktif"}</span>
            <button type="button" disabled={pending} className={pill} onClick={() => run(() => updateCrewAction(c.id, { active: !c.active }))}>{c.active ? "Nonaktifkan" : "Aktifkan"}</button>
            <button type="button" disabled={pending} className={pill} onClick={() => { const next = window.prompt(`Password baru untuk ${c.name} (minimal 8 karakter):`); if (next) run(() => updateCrewAction(c.id, { password: next })); }}>Ganti password</button>
            <button type="button" disabled={pending} className="text-[12.5px] font-semibold text-muted hover:text-[#a12626]" onClick={() => window.confirm(`Hapus akun kasir ${c.name}? Riwayat penjualannya tetap ada.`) && run(() => deleteCrewAction(c.id))}>Hapus</button>
          </li>
        ))}
        {crew.length === 0 && <li className="text-[13.5px] text-muted">Belum ada akun kasir.</li>}
      </ul>
      <form className="mt-4 grid items-end gap-3 border-t border-[var(--card-edge)] pt-4 sm:grid-cols-2 xl:grid-cols-5" onSubmit={(e) => { e.preventDefault(); run(() => createCrewAction(draft), () => setDraft(EMPTY)); }}>
        <label className="text-[13px] font-semibold">Nama<input className={`${field} mt-1.5 font-normal`} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={60} /></label>
        <label className="text-[13px] font-semibold">Username<input className={`${field} mt-1.5 font-normal`} autoComplete="off" placeholder="rani.studio" value={draft.login} onChange={(e) => setDraft({ ...draft, login: e.target.value.toLowerCase().trim() })} /></label>
        <label className="text-[13px] font-semibold">Password<input className={`${field} mt-1.5 font-normal`} type="password" autoComplete="new-password" placeholder="Min. 8 karakter" value={draft.password} onChange={(e) => setDraft({ ...draft, password: e.target.value })} /></label>
        <label className="text-[13px] font-semibold">Booth tugas<select className={`${field} mt-1.5 font-normal`} value={draft.kioskKeyId} onChange={(e) => setDraft({ ...draft, kioskKeyId: e.target.value })}><option value="">Pilih booth</option>{booths.map((b) => <option key={b.id} value={b.id}>{boothName(b)}</option>)}</select></label>
        <button type="submit" disabled={pending || !draft.name || !draft.login || draft.password.length < 8 || !draft.kioskKeyId} className="btn btn-primary h-11 px-5 text-[14px] disabled:opacity-50">{pending && <Spinner />}Tambah kasir</button>
      </form>
      {error && <p role="alert" className="mt-3 text-[13px] text-[#a12626]">{error}</p>}
    </section>
  );
}
