import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dailyCloses,
  formatDay,
  formatReturn,
  formatUpdated,
  formatUsd,
  historyLabel,
  parseFund,
  parseHistory,
  returnPct,
  sparkline,
} from "../lib/fund.ts";

const valid = {
  holdings: [{ id: "cash-usd", ticker: "USD", name: "Cash", quantity: 1, value: 99198.84 }],
  total: 99198.84,
  initialCapital: 100000,
  fetchedAt: "2026-12-12T00:30:00.000Z",
  history: [{ at: "2026-12-11T00:00:00.000Z", value: 100000 }],
};

test("parseFund accepts a valid payload", () => {
  const f = parseFund(valid);
  assert.ok(f);
  assert.equal(f.total, 99198.84);
  assert.equal(f.initialCapital, 100000);
  assert.equal(f.fetchedAt, valid.fetchedAt);
  assert.equal(f.cryptoHoldings, 0);
  assert.equal(formatReturn(f.returnPct), "−0.80%");
});
test("parseFund rejects a null total", () => {
  assert.equal(parseFund({ ...valid, total: null }), null);
  assert.equal(parseFund({ ...valid, total: "5" }), null);
  assert.equal(parseFund({ ...valid, total: Infinity }), null);
});
test("parseFund rejects garbage and non-objects", () => {
  for (const x of [null, undefined, 5, "x", [], true]) {
    assert.equal(parseFund(x), null);
  }
  assert.equal(parseFund({}), null);
});
test("parseFund rejects a bad initialCapital or timestamp", () => {
  assert.equal(parseFund({ ...valid, initialCapital: 0 }), null);
  assert.equal(parseFund({ ...valid, initialCapital: -5 }), null);
  assert.equal(parseFund({ ...valid, initialCapital: NaN }), null);
  assert.equal(parseFund({ ...valid, fetchedAt: "not a date" }), null);
  assert.equal(parseFund({ ...valid, fetchedAt: 5 }), null);
});
test("parseFund rejects a negative total", () => {
  assert.equal(parseFund({ ...valid, total: -1 }), null);
  assert.ok(parseFund({ ...valid, total: 0 }));
});
test("parseFund rejects a non-finite computed return", () => {
  assert.equal(parseFund({ ...valid, total: 1e308, initialCapital: 1e-308 }), null);
});
test("parseFund survives missing or malformed holdings", () => {
  assert.equal(parseFund({ ...valid, holdings: undefined })?.cryptoHoldings, 0);
  assert.equal(parseFund({ ...valid, holdings: [null, 3, {}] })?.cryptoHoldings, 0);
});
test("return percentage maths", () => {
  assert.ok(Math.abs(returnPct(102000, 100000) - 2) < 1e-9);
  assert.ok(Math.abs(returnPct(99000, 100000) + 1) < 1e-9);
  assert.equal(formatReturn(returnPct(102000, 100000)), "+2.00%");
  assert.equal(formatReturn(returnPct(99000, 100000)), "−1.00%");
});
test("formatUsd groups thousands with two decimals", () => {
  assert.equal(formatUsd(99198.84), "$99,198.84");
  assert.equal(formatUsd(100000), "$100,000.00");
  assert.equal(formatUsd(0), "$0.00");
});
test("formatReturn handles positive, negative and zero", () => {
  assert.equal(formatReturn(2), "+2.00%");
  assert.equal(formatReturn(-0.8), "−0.80%");
  assert.equal(formatReturn(0), "0.00%");
  assert.equal(formatReturn(0.001), "0.00%");
  assert.equal(formatReturn(-0.004), "0.00%");
});
test("cash holding is excluded from the crypto count", () => {
  const holdings = [
    { id: "cash-usd", value: 1 },
    { id: "btc", value: 2 },
    { id: "eth", value: 3 },
  ];
  assert.equal(parseFund({ ...valid, holdings })?.cryptoHoldings, 2);
});
test("formatUpdated renders short London time", () => {
  assert.equal(formatUpdated("2026-12-12T00:30:00.000Z"), "12 Dec, 00:30");
  assert.equal(formatUpdated("2026-07-01T12:05:00.000Z"), "1 Jul, 13:05");
});

const iso = (s: string) => Date.parse(s);

test("parseHistory keeps valid points, sorts and de-duplicates", () => {
  const out = parseHistory([
    { at: "2026-10-03T12:00:00Z", value: 5 },
    { at: "2026-10-03T00:00:00Z", value: 4 },
    { at: "2026-10-03T12:00:00Z", value: 6 },
    { at: "bad", value: 1 },
    { at: "2026-10-04T00:00:00Z", value: -1 },
    { at: "2026-10-04T00:00:00Z", value: null },
    { at: "2026-10-04T00:00:00Z", value: Infinity },
    { at: 5, value: 1 },
    null,
    3,
    { at: "2026-10-05T00:00:00Z", value: 0 },
  ]);
  assert.deepEqual(
    out.map((p) => p.v),
    [4, 6, 0],
  );
  assert.ok(out[0].t < out[1].t && out[1].t < out[2].t);
});
test("parseHistory never throws on non-arrays", () => {
  for (const x of [undefined, null, 5, "x", {}, true]) {
    assert.deepEqual(parseHistory(x), []);
  }
});
test("dailyCloses keeps the last point of each London day and the latest point", () => {
  const pts = [
    { t: iso("2026-10-03T08:00:00Z"), v: 1 },
    { t: iso("2026-10-03T22:00:00Z"), v: 2 },
    // 23:30Z on 3 Jul is 00:30 on 4 Jul in London (BST): next day
    { t: iso("2026-07-03T22:00:00Z"), v: 7 },
    { t: iso("2026-07-03T23:30:00Z"), v: 8 },
    { t: iso("2026-10-04T10:00:00Z"), v: 3 },
    { t: iso("2026-10-04T11:00:00Z"), v: 4 },
  ].sort((a, b) => a.t - b.t);
  const out = dailyCloses(pts);
  assert.deepEqual(
    out.map((p) => p.v),
    [7, 8, 2, 4],
  );
  assert.equal(out[out.length - 1].t, pts[pts.length - 1].t);
});
test("dailyCloses handles empty and single input", () => {
  assert.deepEqual(dailyCloses([]), []);
  assert.deepEqual(dailyCloses([{ t: 1, v: 1 }]), [{ t: 1, v: 1 }]);
});
test("sparkline returns null under 2 points", () => {
  assert.equal(sparkline([], 100, 50, 4), null);
  assert.equal(sparkline([{ t: 1, v: 1 }], 100, 50, 4), null);
});
test("sparkline maps time and value linearly with 1 dp", () => {
  const s = sparkline(
    [
      { t: 0, v: 10 },
      { t: 100, v: 20 },
      { t: 200, v: 15 },
    ],
    200,
    100,
    10,
  );
  assert.ok(s);
  assert.equal(s.line, "M10,90L100,10L190,50");
  assert.equal(s.area, "M10,90L100,10L190,50L190,100L10,100Z");
  assert.equal(s.min, 10);
  assert.equal(s.max, 20);
  assert.equal(s.baselineY(15), 50);
});
test("sparkline flat series sits mid-height without NaN", () => {
  const s = sparkline(
    [
      { t: 0, v: 5 },
      { t: 10, v: 5 },
    ],
    100,
    40,
    4,
  );
  assert.ok(s);
  assert.ok(!/NaN|Infinity/.test(s.line + s.area));
  assert.equal(s.line, "M4,20L96,20");
  assert.equal(s.baselineY(5), 20);
});
test("sparkline rounds to one decimal place", () => {
  const s = sparkline(
    [
      { t: 0, v: 0 },
      { t: 3, v: 1 },
      { t: 7, v: 2 },
    ],
    100,
    30,
    3,
  );
  assert.ok(s);
  for (const n of s.line.match(/\d+\.\d+/g) ?? []) {
    assert.ok(n.split(".")[1].length <= 1);
  }
});
test("parseFund reduces history to daily closes, empty when invalid", () => {
  const f = parseFund({
    ...valid,
    history: [
      { at: "2026-12-10T08:00:00Z", value: 1 },
      { at: "2026-12-10T20:00:00Z", value: 2 },
      { at: "2026-12-11T08:00:00Z", value: 3 },
    ],
  });
  assert.deepEqual(
    f?.history.map((p) => p.v),
    [2, 3],
  );
  assert.deepEqual(parseFund({ ...valid, history: undefined })?.history, []);
  assert.deepEqual(parseFund({ ...valid, history: "x" })?.history, []);
});
test("formatDay renders a short London date", () => {
  assert.equal(formatDay(iso("2026-10-03T12:00:00Z")), "3 Oct");
  assert.equal(formatDay(iso("2026-12-12T00:30:00Z")), "12 Dec");
});
test("historyLabel describes start, now, low and high", () => {
  const label = historyLabel(
    [
      { t: iso("2026-10-03T12:00:00Z"), v: 99500 },
      { t: iso("2026-11-01T12:00:00Z"), v: 98000 },
      { t: iso("2026-12-12T12:00:00Z"), v: 99198.84 },
    ],
    100000,
  );
  assert.equal(
    label,
    "Paper fund value from 3 Oct to 12 Dec: started at $100,000, now $99,198.84; lowest daily close $98,000.00, highest daily close $99,500.00.",
  );
});

test("sparkline include keeps a reference value inside the plotted area", () => {
  const s = sparkline(
    [
      { t: 0, v: 10 },
      { t: 10, v: 20 },
    ],
    100,
    60,
    5,
    100,
  );
  assert.ok(s);
  const y = s.baselineY(100);
  assert.ok(y >= 5 && y <= 55);
  assert.equal(s.max, 100);
  assert.equal(s.min, 10);
});
test("sparkline ignores a non-finite include", () => {
  const pts = [
    { t: 0, v: 10 },
    { t: 10, v: 20 },
  ];
  const base = sparkline(pts, 100, 60, 5);
  for (const bad of [NaN, Infinity, -Infinity]) {
    assert.deepEqual(sparkline(pts, 100, 60, 5, bad)?.line, base?.line);
  }
});
test("sparkline minRange stops a small move filling the height", () => {
  const s = sparkline(
    [
      { t: 0, v: 100000 },
      { t: 10, v: 99000 },
      { t: 20, v: 100000 },
    ],
    100,
    100,
    10,
    100000,
    [95000, 105000],
  );
  assert.ok(s);
  assert.equal(s.min, 95000);
  assert.equal(s.max, 105000);
  const inner = 80;
  assert.ok((s.baselineY(99000) - s.baselineY(100000)) / inner < 0.25);
});
test("sparkline minRange widens when data exceeds it", () => {
  const s = sparkline(
    [
      { t: 0, v: 90000 },
      { t: 10, v: 100000 },
    ],
    100,
    100,
    0,
    undefined,
    [95000, 105000],
  );
  assert.equal(s?.min, 90000);
  assert.equal(s?.max, 105000);
});
