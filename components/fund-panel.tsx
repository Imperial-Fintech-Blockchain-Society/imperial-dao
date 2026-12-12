import { getFundSummary } from "@/lib/fund-server";
import { formatReturn, formatUpdated, formatUsd } from "@/lib/fund";
import { links } from "@/lib/content";

export async function FundPanel() {
  const fund = await getFundSummary();
  if (!fund) return null;
  const ret = formatReturn(fund.returnPct);
  const glyph = ret.startsWith("+") ? "▲ " : ret.startsWith("\u2212") ? "▼ " : "";
  return (
    <section className="fund-panel" aria-labelledby="fund-panel-title">
      <h3 id="fund-panel-title" className="fund-label">
        PAPER FUND
      </h3>
      <p className="fund-value">
        <data value={fund.total.toFixed(2)}>{formatUsd(fund.total)}</data>
      </p>
      <p className="fund-return">
        <span aria-hidden="true">{glyph}</span>
        <data value={fund.returnPct.toFixed(2)}>{ret}</data>{" "}
        <span className="fund-note">since launch</span>
      </p>
      <p className="fund-meta">
        Simulated {formatUsd(fund.initialCapital).replace(/\.00$/, "")} fund.
        No real money. Updated{" "}
        <time dateTime={fund.fetchedAt}>{formatUpdated(fund.fetchedAt)}</time>.{" "}
        <a href={links.consensusFund}>See the fund on IFBS Consensus</a>
      </p>
    </section>
  );
}
