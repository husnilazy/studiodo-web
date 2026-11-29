import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SiteLogo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CrewPosProvider } from "@/components/pos/PosApi";
import { CrewTabs } from "@/components/pos/CrewTabs";
import { CREW_COOKIE, CREW_NAME_COOKIE } from "@/lib/crew";
import { crewLogoutAction, crewPosAction } from "../actions";

export const metadata: Metadata = { title: "Kasir", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function CrewLayout({ children }: { children: ReactNode }) {
  const jar = await cookies();
  if (!jar.get(CREW_COOKIE)) redirect("/kru/masuk");
  return (
    <CrewPosProvider action={crewPosAction}>
      <div className="dash min-h-screen">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 p-4 md:p-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4"><SiteLogo /><div><p className="font-display text-[20px] font-medium leading-tight tracking-tight">Kasir</p><p className="text-[12.5px] text-muted">{jar.get(CREW_NAME_COOKIE)?.value}</p></div></div>
          <div className="flex items-center gap-2">
            <ThemeToggle className="h-11! w-11! bg-[var(--card)] shadow-sm ring-1 ring-[var(--card-edge)]" />
            <form action={crewLogoutAction}><button type="submit" className="btn px-4 py-2.5 text-[13.5px]">Keluar</button></form>
          </div>
        </header>
        <CrewTabs />
        {children}
        </div>
      </div>
    </CrewPosProvider>
  );
}
