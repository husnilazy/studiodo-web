"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Spinner } from "@/components/Spinner";
import { crewLoginAction, type CrewLoginState } from "@/app/kru/actions";

const field = "mt-1.5 h-12 w-full rounded-2xl border-0 bg-[var(--soft)] px-4 text-[15px] font-normal text-foreground outline-none focus:ring-2 focus:ring-accent/40";

export function CrewLoginForm() {
  const [state, action, pending] = useActionState<CrewLoginState, FormData>(crewLoginAction, { error: null });
  return (
    <form action={action} className="mt-5 flex flex-col gap-3">
      <label className="text-[13px] font-semibold">Username<input name="login" autoComplete="username" autoCapitalize="none" required className={field} /></label>
      <label className="text-[13px] font-semibold">Password<input name="password" type="password" autoComplete="current-password" required className={field} /></label>
      {state.error && <p role="alert" className="text-[13px] text-[#a12626]">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-primary mt-1 px-6 py-3.5 text-[15px] disabled:opacity-50">{pending && <Spinner />}Masuk</button>
      <Link href="/masuk" className="text-center text-[13px] font-semibold text-accent hover:underline">Login pemilik / admin</Link>
    </form>
  );
}
