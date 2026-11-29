"use client";

import type { BoothOption } from "@/lib/financeTypes";
import { boothName } from "@/lib/financeTypes";

export type BoothScopeValue = { boothScope: "all" | "selected"; boothIds: string[] };
export const ALL_BOOTHS: BoothScopeValue = { boothScope: "all", boothIds: [] };
export const scopeReady = (v: BoothScopeValue) => v.boothScope === "all" || v.boothIds.length > 0;

export function scopeText(scope: string | undefined, ids: string[] | undefined, booths: BoothOption[]) {
  if (scope !== "selected") return "Semua booth";
  const names = (ids ?? []).map((id) => { const b = booths.find((x) => x.id === id); return b ? boothName(b) : "booth dicabut"; });
  return names.length ? names.join(", ") : "Tidak berlaku di booth mana pun";
}

/** "Where may this code be used?" The API enforces it; this only collects the choice. */
export function BoothScopePicker({ booths, value, onChange, label = "Berlaku di" }: { booths: BoothOption[]; value: BoothScopeValue; onChange: (v: BoothScopeValue) => void; label?: string }) {
  const toggle = (id: string) => onChange({ boothScope: "selected", boothIds: value.boothIds.includes(id) ? value.boothIds.filter((x) => x !== id) : [...value.boothIds, id] });
  const pill = (on: boolean) => `rounded-full px-4 py-1.5 text-[13px] font-semibold transition ${on ? "bg-foreground text-[var(--on-foreground)] shadow-sm" : "text-muted"}`;
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="mt-2 inline-flex rounded-full border border-foreground/10 bg-foreground/[0.04] p-1">
        <button type="button" aria-pressed={value.boothScope === "all"} className={pill(value.boothScope === "all")} onClick={() => onChange(ALL_BOOTHS)}>Semua booth</button>
        <button type="button" aria-pressed={value.boothScope === "selected"} className={pill(value.boothScope === "selected")} onClick={() => onChange({ boothScope: "selected", boothIds: value.boothIds })}>Booth tertentu</button>
      </div>
      {value.boothScope === "selected" && (
        <div className="mt-2 flex flex-wrap gap-2">
          {booths.map((b) => (
            <label key={b.id} className={`flex cursor-pointer items-center gap-2 rounded-2xl px-3.5 py-2 text-[13.5px] ring-1 ${value.boothIds.includes(b.id) ? "bg-accent/10 ring-accent" : "ring-foreground/10"}`}>
              <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={value.boothIds.includes(b.id)} onChange={() => toggle(b.id)} />{boothName(b)}
            </label>
          ))}
          {booths.length === 0 && <p className="text-[13px] text-muted">Belum ada booth.</p>}
          {booths.length > 0 && value.boothIds.length === 0 && <p className="w-full text-[13px] text-[#a12626]">Pilih minimal satu booth.</p>}
        </div>
      )}
    </fieldset>
  );
}
