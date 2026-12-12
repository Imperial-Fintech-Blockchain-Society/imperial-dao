// Pure helpers for the paper-fund panel. The fetch lives in lib/fund-server.ts.
export type FundSummary = {
  total: number;
  initialCapital: number;
  returnPct: number;
  fetchedAt: string;
  cryptoHoldings: number;
};

const CASH_ID = "cash-usd";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Same formula IFBS Consensus uses. */
export function returnPct(total: number, initialCapital: number): number {
  return (total / initialCapital - 1) * 100;
}

/** Validates the public /api/fund payload. history is deliberately ignored. */
export function parseFund(json: unknown): FundSummary | null {
  if (!isRecord(json)) return null;
  const { total, initialCapital, fetchedAt, holdings } = json;
  if (typeof total !== "number" || !Number.isFinite(total) || total < 0) return null;
  if (
    typeof initialCapital !== "number" ||
    !Number.isFinite(initialCapital) ||
    initialCapital <= 0
  )
    return null;
  if (typeof fetchedAt !== "string" || Number.isNaN(Date.parse(fetchedAt)))
    return null;
  const cryptoHoldings = Array.isArray(holdings)
    ? holdings.filter((h) => isRecord(h) && typeof h.id === "string" && h.id !== CASH_ID).length
    : 0;
  const ret = returnPct(total, initialCapital);
  if (!Number.isFinite(ret)) return null;
  return {
    total,
    initialCapital,
    returnPct: ret,
    fetchedAt,
    cryptoHoldings,
  };
}

const usd = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "USD",
  currencyDisplay: "narrowSymbol",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
export const formatUsd = (n: number): string => usd.format(n);

export function formatReturn(p: number): string {
  const text = Math.abs(p).toFixed(2);
  if (text === "0.00") return "0.00%";
  return `${p > 0 ? "+" : "\u2212"}${text}%`;
}

/** "12 Dec, 00:30" in Europe/London, stable between server and client. */
export function formatUpdated(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} ${get("month")}, ${get("hour")}:${get("minute")}`;
}
