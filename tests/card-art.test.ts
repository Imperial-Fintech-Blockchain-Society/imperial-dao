import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CHAIN,
  DEPTH,
  VIEW,
  blockRows,
  cumulative,
  depthAt,
  depthY,
  makeBook,
  maxDepthFor,
  mine,
  sideArea,
  sideLine,
} from "../lib/card-art.ts";

test("makeBook is deterministic for a seed and has positive sizes", () => {
  assert.deepEqual(makeBook(7), makeBook(7));
  assert.notDeepEqual(makeBook(7), makeBook(8));
  const { bids, asks } = makeBook(7);
  assert.equal(bids.length, DEPTH.levels);
  assert.equal(asks.length, DEPTH.levels);
  for (const s of [...bids, ...asks]) assert.ok(s > 0);
});

test("cumulative depth only grows", () => {
  const cum = cumulative(makeBook(7).bids);
  for (let i = 1; i < cum.length; i++) assert.ok(cum[i] > cum[i - 1]);
});

test("depth heights stay between the top and the baseline", () => {
  assert.equal(depthY(0, 10), DEPTH.base);
  assert.equal(depthY(10, 10), DEPTH.top);
  assert.equal(depthY(99, 10), DEPTH.top);
});

test("each side runs from the spread gap to its chart edge", () => {
  const book = makeBook(7);
  const max = maxDepthFor(book);
  const bid = sideLine(book.bids, "bid", max);
  const ask = sideLine(book.asks, "ask", max);
  assert.ok(bid.startsWith(`M${DEPTH.mid - DEPTH.spread} ${DEPTH.base}`));
  assert.ok(ask.startsWith(`M${DEPTH.mid + DEPTH.spread} ${DEPTH.base}`));
  assert.ok(bid.endsWith("H0"));
  assert.ok(ask.endsWith(`H${VIEW.width}`));
  assert.ok(sideArea(book.bids, "bid", max).endsWith(`V${DEPTH.base}Z`));
});

test("depthAt reads the side under the cursor and nothing in the gap", () => {
  const book = makeBook(7);
  const max = maxDepthFor(book);
  assert.equal(depthAt(DEPTH.mid, book, max), null);
  assert.equal(depthAt(10, book, max)?.side, "bid");
  assert.equal(depthAt(430, book, max)?.side, "ask");
  // Furthest out reads the whole side.
  assert.equal(depthAt(0, book, max)?.depth, cumulative(book.bids).at(-1));
  assert.equal(depthAt(VIEW.width, book, max)?.depth, cumulative(book.asks).at(-1));
});

test("mining drops the oldest block and appends the next height", () => {
  const start = CHAIN.slots.map((_, i) => i + 1);
  const next = mine(start);
  assert.equal(next.length, CHAIN.slots.length);
  assert.deepEqual(next, [...start.slice(1), start.length + 1]);
  // The newest block sits one slot left of the dashed pending slot.
  assert.equal(CHAIN.pending - CHAIN.slots.at(-1)!, 88);
});

test("block rows are deterministic fractions of the row width", () => {
  assert.deepEqual(blockRows(42), blockRows(42));
  for (const r of blockRows(42)) assert.ok(r > 0 && r <= 1);
});
