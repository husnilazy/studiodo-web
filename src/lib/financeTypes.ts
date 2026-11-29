// Shapes returned by the API's /api/finance/* and /api/crew routes (server/routes/finance.ts, crew.ts).

export type Totals = { qrisGateway: number; qrisManual: number; cash: number; transfer: number; other: number; refunds: number; net: number; count: number };
export type BoothOption = { id: string; label: string | null };

export type IncomeSummary = {
  from: string; to: string; boothId: string | null; boothOptions: BoothOption[];
  totals: Totals;
  days: (Totals & { date: string })[];
  booths: (Totals & { boothId: string | null; label: string })[];
  cashiers: (Totals & { name: string })[];
  review: Record<"duplicate" | "underpaid" | "sandbox" | "estimated", { count: number; amount: number }>;
  activity: { offlinePending: { count: number; amount: number }; paidSessions: number; cashCodeSessions: number; freeVoucherSessions: number; eventSessions: number; voucherRedemptions: number; discountGiven: number };
};

export type TransactionItem = {
  key: string; type: "session" | "order" | "voucher"; id: string; at: string; kind: "money" | "refund" | "free" | "unpaid" | "offline";
  source: string; method: string; provider: string | null; amount: number; boothId: string | null; boothLabel: string | null; cashier: string | null;
  reference: string | null; gatewayTxnId: string | null; voucherCode: string | null; flag: string | null; estimated: boolean;
};
export type TransactionList = { from: string; to: string; page: number; pageSize: number; total: number; sum: number; boothOptions: BoothOption[]; items: TransactionItem[] };

export type TransactionDetail = {
  session: null | {
    id: string; createdAt: string; completedAt: string | null; paidLateAt: string | null; status: string; method: string; total: number; booth: string | null;
    packageName: string | null; extras: { id: string; name: string; price: number }[]; additionalPrintsPaid: number; additionalPrintsPending: number;
    voucherCode: string | null; customerWhatsapp: string | null; customerEmail: string | null; gatewayInvoices: { invoice: string; txnId: string | null }[];
  };
  order: null | {
    id: string; orderNumber: string; createdAt: string; items: { name: string; qty: number; unitPrice: number }[]; subtotal: number; discount: number; total: number; method: string;
    cashReceived: number | null; change: number | null; cashier: string | null; booth: string | null; customerName: string | null; customerWhatsapp: string | null;
  };
  voucher: null | { code: string; type: string; invoiceNumber: string | null; cashAmount: number | null; customerName: string | null; createdBy: string | null; createdAt: string; usedCount: number; boothScope: string };
  redemptions: { id: string; code: string; purpose: string; original: number; discount: number; final: number; at: string; booth: string | null }[];
  records: { id: string; paidAt: string; source: string; method: string; provider: string | null; amount: number; reference: string | null; gatewayTxnId: string | null; details: Record<string, string>; confirmedVia: string; flag: string | null; estimated: boolean; cashier: string | null; booth: string | null }[];
  refunds: { id: string; amount: number; reason: string; at: string }[];
};
export type DokuStatus = { environment: string; results: { invoice: string; txnId: string | null; paid: boolean | null; recorded: boolean }[] };
export type CrewAccount = { id: string; name: string; login: string; kioskKeyId: string | null; active: boolean; lastLoginAt: string | null };

const METHODS: Record<string, string> = { qris: "QRIS kasir", doku: "QRIS DOKU", cash: "Cash", transfer: "Transfer", other: "Lainnya", unknown: "Tidak diketahui", voucher: "Voucher", cash_code: "Kode cash", event: "Event gratis", offline: "Offline" };
export const methodLabel = (method: string, provider?: string | null) => (method === "qris" && provider ? `QRIS ${provider.toUpperCase()}` : METHODS[method] ?? method);
export const sourceLabel = (source: string) => ({ session: "Sesi foto", additional_print: "Cetak tambahan", pos_order: "Kasir", cash_invoice: "Invoice cash", refund: "Refund" })[source] ?? source;
export const FLAG_LABEL: Record<string, string> = { duplicate: "Bayar ganda — cek", underpaid: "Kurang bayar — cek", sandbox: "Uji coba", pending: "Menunggu", expired: "Kedaluwarsa", failed: "Gagal" };

export const wibToday = (offsetDays = 0) => new Date(Date.now() + 7 * 3600_000 + offsetDays * 86_400_000).toISOString().slice(0, 10);
export const dateTimeWib = (v: string | null | undefined) => (v ? new Date(v).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Jakarta" }) : "-");
export const boothName = (b: BoothOption) => b.label || `Booth ${b.id.slice(0, 4)}`;
