import type { Metadata } from "next";
import { CrewLoginForm } from "@/components/pos/CrewLoginForm";
import { SiteLogo } from "@/components/Logo";

export const metadata: Metadata = { title: "Masuk kasir", robots: { index: false, follow: false } };

export default async function CrewLoginPage({ searchParams }: { searchParams: Promise<{ sesi?: string }> }) {
  const expired = (await searchParams).sesi === "habis";
  return (
    <main className="dash grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-[400px] rounded-[28px] bg-[var(--card)] p-8 shadow-xl ring-1 ring-[var(--card-edge)]">
        <SiteLogo />
        <h1 className="mt-6 font-display text-[26px] tracking-tight">Masuk sebagai kasir</h1>
        <p className="mt-1.5 text-[14px] text-muted">Pakai akun kasir yang dibuat pemilik di menu Kasir → Produk &amp; pengaturan.</p>
        {expired && <p role="status" className="mt-3 rounded-2xl bg-[#fff3d6] px-4 py-2.5 text-[13px] text-[#5c4400]">Sesi kasir habis atau sudah dinonaktifkan. Masuk lagi.</p>}
        <CrewLoginForm />
      </div>
    </main>
  );
}
