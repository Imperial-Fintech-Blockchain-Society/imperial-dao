import "server-only";
import { parseFund, type FundSummary } from "./fund.ts";

const FUND_URL = "https://www.ifbsconsensus.com/api/fund";

/**
 * Server-side only: the endpoint sends no CORS header. Cached with
 * fetch's next.revalidate (no cacheComponents in this project), so the
 * homepage stays prerendered and refreshes about every 60 s. Any failure
 * returns null and the panel renders nothing.
 */
export async function getFundSummary(): Promise<FundSummary | null> {
  try {
    const res = await fetch(FUND_URL, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return parseFund(await res.json());
  } catch {
    return null;
  }
}
