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

import { initialMonth } from "../lib/calendar.ts";
const oct = { date: "2026-10-16" };
const span = { date: "2026-10-30", endDate: "2026-11-02" };
test("initialMonth stays on the current month when it has events", () => {
  assert.deepEqual(initialMonth("2026-10-20", [oct]), { year: 2026, month: 9 });
  // A multi-day event running into the current month counts.
  assert.deepEqual(initialMonth("2026-11-01", [span]), { year: 2026, month: 10 });
});
test("initialMonth jumps to the next month with an upcoming event", () => {
  const later = { date: "2027-02-10" };
  assert.deepEqual(initialMonth("2026-12-12", [oct, later]), { year: 2027, month: 1 });
  // Order of the list does not matter; the earliest upcoming month wins.
  const mar = { date: "2027-03-01" };
  assert.deepEqual(initialMonth("2026-12-12", [mar, later]), { year: 2027, month: 1 });
});
test("initialMonth ignores past events and keeps the current month when none are upcoming", () => {
  assert.deepEqual(initialMonth("2026-12-12", [oct, span]), { year: 2026, month: 11 });
  assert.deepEqual(initialMonth("2026-12-12", []), { year: 2026, month: 11 });
});
test("initialMonth handles a year boundary and an event that started earlier but is still running", () => {
  assert.deepEqual(initialMonth("2026-12-12", [{ date: "2027-01-05" }]), { year: 2027, month: 0 });
  assert.deepEqual(initialMonth("2026-12-12", [{ date: "2026-12-01", endDate: "2026-12-20" }]), { year: 2026, month: 11 });
});
