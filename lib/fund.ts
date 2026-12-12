// Pure helpers for the paper-fund panel. The fetch lives in lib/fund-server.ts.
export type FundSummary = {
  total: number;
  initialCapital: number;
  returnPct: number;
  fetchedAt: string;
  cryptoHoldings: number;
  /** Daily closes (London days) plus the latest point, oldest first. */
  history: HistoryPoint[];
};

export type HistoryPoint = { t: number; v: number };

const CASH_ID = "cash-usd";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Same formula IFBS Consensus uses. */
export function returnPct(total: number, initialCapital: number): number {
  return (total / initialCapital - 1) * 100;
}

/** Validates the public /api/fund payload. A bad history yields history: []. */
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
    history: dailyCloses(parseHistory(json.history)),
  };
}

/** Valid, time-sorted, de-duplicated points from the raw history array. Never throws. */
export function parseHistory(raw: unknown): HistoryPoint[] {
  if (!Array.isArray(raw)) return [];
  const byTime = new Map<number, number>();
  for (const e of raw) {
    if (!isRecord(e)) continue;
    const { at, value } = e;
    if (typeof at !== "string" || typeof value !== "number") continue;
    const t = Date.parse(at);
    if (Number.isNaN(t) || !Number.isFinite(value) || value < 0) continue;
    byTime.set(t, value);
  }
  return [...byTime]
    .sort((a, b) => a[0] - b[0])
    .map(([t, v]) => ({ t, v }));
}

/**
 * Last point of each calendar day in timeZone, plus the very latest point.
 * Expects points sorted by time and valid (as parseHistory returns).
 */
export function dailyCloses(
  points: HistoryPoint[],
  timeZone = "Europe/London",
): HistoryPoint[] {
  const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone });
  const out: HistoryPoint[] = [];
  let lastKey = "";
  for (const p of points) {
    const key = dayKey.format(p.t);
    if (key === lastKey) out[out.length - 1] = p;
    else out.push(p);
    lastKey = key;
  }
  return out;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * SVG path strings for a value-over-time line and its area. Points must be
 * sorted by time and finite. x is linear in time, y linear in value. The
 * plotted value range is the data range widened to include `include` (ignored
 * if not finite) and `minRange` [lo, hi] (so small moves stay small); the
 * returned min and max are that plotted range. A flat range is drawn mid-height.
 */
export function sparkline(
  points: HistoryPoint[],
  width: number,
  height: number,
  pad: number,
  include?: number,
  minRange?: [number, number],
): {
  line: string;
  area: string;
  min: number;
  max: number;
  baselineY: (v: number) => number;
} | null {
  if (points.length < 2) return null;
  const t0 = points[0].t;
  const span = points[points.length - 1].t - t0;
  let min = Math.min(...points.map((p) => p.v));
  let max = Math.max(...points.map((p) => p.v));
  if (include !== undefined && Number.isFinite(include)) {
    min = Math.min(min, include);
    max = Math.max(max, include);
  }
  if (minRange && Number.isFinite(minRange[0]) && Number.isFinite(minRange[1])) {
    min = Math.min(min, minRange[0]);
    max = Math.max(max, minRange[1]);
  }
  const innerW = width - 2 * pad;
  const innerH = height - 2 * pad;
  const x = (t: number) =>
    round1(span > 0 ? pad + ((t - t0) / span) * innerW : width / 2);
  const baselineY = (v: number) =>
    round1(max > min ? pad + ((max - v) / (max - min)) * innerH : height / 2);
  const line = points
    .map((p, i) => `${i ? "L" : "M"}${x(p.t)},${baselineY(p.v)}`)
    .join("");
  const area = `${line}L${x(points[points.length - 1].t)},${height}L${x(t0)},${height}Z`;
  return { line, area, min, max, baselineY };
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

/** "3 Oct" in Europe/London. */
export function formatDay(ms: number): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "short",
  }).formatToParts(new Date(ms));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} ${get("month")}`;
}

/** Accessible description of the chart. Needs 2+ daily-close points. */
export function historyLabel(points: HistoryPoint[], initialCapital: number): string {
  const first = points[0];
  const last = points[points.length - 1];
  const low = Math.min(...points.map((p) => p.v));
  const high = Math.max(...points.map((p) => p.v));
  return `Paper fund value from ${formatDay(first.t)} to ${formatDay(last.t)}: started at ${formatUsd(initialCapital).replace(/\.00$/, "")}, now ${formatUsd(last.v)}; lowest daily close ${formatUsd(low)}, highest daily close ${formatUsd(high)}.`;
}
