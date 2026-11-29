"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/kru", label: "Jual" }, { href: "/kru/antrean", label: "Antrean" }, { href: "/kru/penjualan", label: "Penjualan & refund" },
  { href: "/kru/shift", label: "Shift & kas" }, { href: "/kru/riwayat", label: "Riwayat booth" },
];

export function CrewTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu kasir" className="dash-scroll -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {TABS.map((t) => {
        const active = t.href === "/kru" ? pathname === t.href : pathname.startsWith(t.href);
        return <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined} className={`shrink-0 rounded-full px-4 py-2.5 text-[13.5px] font-semibold ${active ? "bg-[var(--ink)] text-white shadow-sm" : "bg-[var(--card)] text-muted ring-1 ring-[var(--card-edge)] hover:text-foreground"}`}>{t.label}</Link>;
      })}
    </nav>
  );
}
