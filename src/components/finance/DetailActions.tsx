"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/Spinner";
import { usePos } from "@/components/pos/PosApi";
import type { DokuStatus } from "@/lib/financeTypes";
import { formatRupiah } from "@/lib/format";

/** The cashier confirms that the cash of an offline sale is really in hand; only then is it income. */
export function ConfirmOfflineCash({ sessionId, total }: { sessionId: string; total: number }) {
  const { call } = usePos();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const confirm = () => {
    if (!window.confirm(`Uang cash ${formatRupiah(total)} untuk sesi ini benar sudah diterima? Namamu tercatat sebagai yang mengonfirmasi.`)) return;
    setError(null);
    start(async () => {
      const r = await call("POST", `/api/finance/offline/${sessionId}/confirm`, { received: true });
      if (!r.ok) return setError(r.error);
      router.refresh();
    });
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-[#fff3d6] p-5 text-[14px] text-[#5c4400]">
      <p className="min-w-0 flex-1">Sesi ini dijual saat booth offline. Uang {formatRupiah(total)} <b>belum</b> dihitung sebagai pemasukan sampai ada yang memastikan sudah diterima.{error && <span role="alert" className="mt-1 block text-[#a12626]">{error}</span>}</p>
      <button type="button" disabled={pending} onClick={confirm} className="btn btn-primary px-5 py-3 text-[14px] disabled:opacity-50">{pending && <Spinner />}Uang sudah diterima</button>
    </div>
  );
}

/** Owner only. Read-only: asks DOKU about every invoice of the session and shows where the two disagree. */
export function DokuCheck({ sessionId }: { sessionId: string }) {
  const { call } = usePos();
  const [result, setResult] = useState<DokuStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const ask = () => {
    setError(null);
    start(async () => {
      const r = await call<DokuStatus>("POST", `/api/finance/detail/session/${sessionId}/doku-status`, {});
      if (!r.ok) return setError(r.error);
      setResult(r.data);
    });
  };
  return (
    <div className="mt-3">
      <button type="button" disabled={pending} onClick={ask} className="btn px-5 py-2.5 text-[13.5px] font-semibold ring-2 ring-accent/40 disabled:opacity-50">{pending && <Spinner />}Cek status ke DOKU</button>
      {error && <p role="alert" className="mt-2 text-[13px] text-[#a12626]">{error}</p>}
      {result && (
        <ul className="mt-2 space-y-1 text-[13.5px]">
          {result.results.map((x) => (
            <li key={x.invoice}><span className="font-mono text-[12px]">{x.invoice}</span>: <b>{x.paid === null ? "DOKU tidak menjawab" : x.paid ? (x.recorded ? "lunas di DOKU, tercatat" : "LUNAS DI DOKU, BELUM TERCATAT") : x.recorded ? "tercatat, tetapi DOKU belum bilang lunas" : "tidak dibayar"}</b></li>
          ))}
          <li className="text-[12px] text-muted">Mode DOKU: {result.environment === "production" ? "produksi" : "sandbox"}. Pengecekan ini tidak mengubah data.</li>
        </ul>
      )}
    </div>
  );
}
