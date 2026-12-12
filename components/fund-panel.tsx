import { getFundSummary } from "@/lib/fund-server";
import {
  formatDay,
  formatReturn,
  formatUpdated,
  formatUsd,
  historyLabel,
  sparkline,
} from "@/lib/fund";
import { links } from "@/lib/content";

export async function FundPanel() {
  const fund = await getFundSummary();
  if (!fund) return null;
  const ret = formatReturn(fund.returnPct);
  const W = 400;
  const H = 72;
  const chart = sparkline(fund.history, W, H, 4, fund.initialCapital, [
    fund.initialCapital * 0.95,
    fund.initialCapital * 1.05,
  ]);
  const first = fund.history[0];
  const glyph = ret.startsWith("+") ? "▲ " : ret.startsWith("\u2212") ? "▼ " : "";
  return (
    <section className="fund-panel" aria-labelledby="fund-panel-title">
      <p id="fund-panel-title" className="fund-label">
        PAPER FUND
      </p>
      <p className="fund-value">
        <data value={fund.total.toFixed(2)}>{formatUsd(fund.total)}</data>
      </p>
      <p className="fund-return">
        <span aria-hidden="true">{glyph}</span>
        <data value={fund.returnPct.toFixed(2)}>{ret}</data>{" "}
        <span className="fund-note">since launch</span>
      </p>
      {chart && first ? (
        <figure className="fund-chart">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={historyLabel(fund.history, fund.initialCapital)}
          >
            <line
              className="fund-chart-base"
              x1="0"
              x2={W}
              y1={chart.baselineY(fund.initialCapital)}
              y2={chart.baselineY(fund.initialCapital)}
            />
            <path className="fund-chart-area" d={chart.area} />
            <path className="fund-chart-line" d={chart.line} />
          </svg>
          <figcaption className="fund-chart-axis" aria-hidden="true">
            <span>{formatDay(first.t)}</span>
            <span>Now</span>
          </figcaption>
        </figure>
      ) : null}
      <p className="fund-meta">
        Simulated {formatUsd(fund.initialCapital).replace(/\.00$/, "")} fund.
        No real money. Updated{" "}
        <time dateTime={fund.fetchedAt}>{formatUpdated(fund.fetchedAt)}</time>.{" "}
        <a href={links.consensusFund}>See the fund on IFBS Consensus</a>
      </p>
    </section>
  );
}
