"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/Spinner";
import { setDrawerAction } from "@/app/portal/kasir/actions";

export function DrawerSelect({ drawer, booths }: { drawer: string; booths: { id: string; label: string | null }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className="flex items-center gap-2 text-[13px] font-semibold text-muted">
      {pending && <Spinner />}Laci kas
      <select
        className="h-10 rounded-full border-0 bg-[var(--card)] px-4 text-[13.5px] font-semibold text-foreground ring-1 ring-[var(--card-edge)]"
        value={drawer} disabled={pending}
        onChange={(e) => { const value = e.target.value; start(async () => { await setDrawerAction(value); router.refresh(); }); }}
      >
        <option value="">Kasir pusat (semua booth)</option>
        {booths.map((b) => <option key={b.id} value={b.id}>{b.label || `Booth ${b.id.slice(0, 4)}`}</option>)}
      </select>
    </label>
  );
}
