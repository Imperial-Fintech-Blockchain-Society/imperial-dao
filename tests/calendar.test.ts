import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calendarDays,
  dateKey,
  eventOccursOn,
  eventOccursInMonth,
} from "../lib/calendar.ts";
test("calendar starts on Monday and includes all dates in a leap-year February", () => {
  const days = calendarDays(2028, 1);
  assert.deepEqual(days.slice(0, 3), [null, 1, 2]);
  assert.equal(days.filter(Boolean).length, 29);
  assert.equal(days.length % 7, 0);
});
test("October calendar places the workshop dates and month boundaries correctly", () => {
  const days = calendarDays(2026, 9);
  assert.deepEqual(days.slice(0, 4), [null, null, null, 1]);
  assert.equal(days.filter(Boolean).at(-1), 31);
  assert.equal(dateKey(2026, 9, 6), "2026-10-06");
});
test("workshop week is shown on every day, inclusive of both endpoints", () => {
  const workshop = { date: "2026-10-26", endDate: "2026-10-30" };
  assert.equal(eventOccursOn(workshop, "2026-10-25"), false);
  for (let d = 26; d <= 30; d++)
    assert.equal(eventOccursOn(workshop, `2026-10-${d}`), true);
  assert.equal(eventOccursOn(workshop, "2026-10-31"), false);
});
test("multi-day events can cross a month boundary and single-day events only occur once", () => {
  const event = { date: "2026-10-30", endDate: "2026-11-02" };
  assert.equal(eventOccursInMonth(event, 2026, 9), true);
  assert.equal(eventOccursInMonth(event, 2026, 10), true);
  assert.equal(eventOccursInMonth(event, 2026, 11), false);
  assert.equal(eventOccursOn({ date: "2026-10-21" }, "2026-10-21"), true);
  assert.equal(eventOccursOn({ date: "2026-10-21" }, "2026-10-22"), false);
});
