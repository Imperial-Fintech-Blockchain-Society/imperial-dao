import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatReturn,
  formatUpdated,
  formatUsd,
  parseFund,
  returnPct,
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
