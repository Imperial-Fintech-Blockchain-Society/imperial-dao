import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isPastEvent,
  eventsHighlight,
  splitEvents,
  formatEventDate,
} from "../lib/calendar.ts";

test("isPastEvent uses the end date and treats today as not past", () => {
  assert.equal(isPastEvent({ date: "2026-10-16" }, "2026-12-12"), true);
  assert.equal(isPastEvent({ date: "2026-12-12" }, "2026-12-12"), false);
  assert.equal(isPastEvent({ date: "2026-12-01", endDate: "2026-12-20" }, "2026-12-12"), false);
  assert.equal(isPastEvent({ date: "2027-01-05" }, "2026-12-12"), false);
});

test("splitEvents: upcoming soonest first, past latest first", () => {
  const a = { date: "2026-10-16" }, b = { date: "2026-10-31" }, c = { date: "2027-01-10" }, d = { date: "2027-01-05" };
  assert.deepEqual(splitEvents("2026-12-12", [a, c, b, d]), { upcoming: [d, c], past: [b, a] });
  assert.deepEqual(splitEvents("2026-12-12", []), { upcoming: [], past: [] });
});

test("splitEvents: a running event is upcoming; past order uses the end date", () => {
  const running = { date: "2026-12-01", endDate: "2026-12-20" };
  const week = { date: "2026-10-26", endDate: "2026-10-30" }; // ends after `talk`
  const talk = { date: "2026-10-28" };
  assert.deepEqual(splitEvents("2026-12-12", [talk, running, week]), {
    upcoming: [running],
    past: [week, talk],
  });
});

test("eventsHighlight shows upcoming events soonest first, else the most recent past ones", () => {
  const a = { date: "2026-10-16" }, b = { date: "2026-10-31" }, c = { date: "2027-01-10" }, d = { date: "2027-01-05" };
  assert.deepEqual(eventsHighlight("2026-12-12", [a, c, b, d], 3), { kind: "upcoming", items: [d, c] });
  assert.deepEqual(eventsHighlight("2026-12-12", [a, b], 3), { kind: "recent", items: [b, a] });
  assert.deepEqual(eventsHighlight("2026-12-12", [a, b], 1), { kind: "recent", items: [b] });
  const running = { date: "2026-12-01", endDate: "2026-12-20" };
  assert.deepEqual(eventsHighlight("2026-12-12", [a, running], 3), { kind: "upcoming", items: [running] });
  assert.deepEqual(eventsHighlight("2026-12-12", [], 3), { kind: "recent", items: [] });
});

test("formatEventDate: single day, a range in one month, and a range across months", () => {
  assert.equal(formatEventDate({ date: "2026-10-21" }), "Wed 21 Oct");
  assert.equal(formatEventDate({ date: "2026-10-26", endDate: "2026-10-30" }), "26–30 Oct");
  assert.equal(formatEventDate({ date: "2026-10-30", endDate: "2026-11-02" }), "30 Oct – 2 Nov");
});

import { eventDateLabel, relativeDay } from "../lib/calendar.ts";

test("eventDateLabel: day and weekday for one day, a weekday span for a range", () => {
  assert.deepEqual(eventDateLabel({ date: "2027-01-19" }), { day: "19 Jan", weekday: "Tuesday" });
  assert.deepEqual(eventDateLabel({ date: "2026-10-26", endDate: "2026-10-30" }), { day: "26–30 Oct", weekday: "Mon – Fri" });
  assert.deepEqual(eventDateLabel({ date: "2026-10-30", endDate: "2026-11-02" }), { day: "30 Oct – 2 Nov", weekday: "Fri – Mon" });
});

test("relativeDay: Today for a running event, Tomorrow for the next day, else null", () => {
  assert.equal(relativeDay({ date: "2026-12-15" }, "2026-12-15"), "Today");
  assert.equal(relativeDay({ date: "2026-12-10", endDate: "2026-12-20" }, "2026-12-15"), "Today");
  assert.equal(relativeDay({ date: "2026-12-16" }, "2026-12-15"), "Tomorrow");
  assert.equal(relativeDay({ date: "2027-01-01" }, "2026-12-31"), "Tomorrow");
  assert.equal(relativeDay({ date: "2026-12-17" }, "2026-12-15"), null);
  assert.equal(relativeDay({ date: "2026-12-01" }, "2026-12-15"), null);
});
