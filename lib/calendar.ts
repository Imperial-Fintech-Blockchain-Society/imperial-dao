// Event dates are YYYY-MM-DD strings, read as Europe/London calendar dates.
// Plain string comparison orders them correctly.

type Dated = { date: string; endDate?: string };

/** Today's date in London, as YYYY-MM-DD. */
export function londonToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** An event is past once its last day (end date, else date) is before today. */
export function isPastEvent(event: Dated, today: string) {
  return (event.endDate ?? event.date) < today;
}

/**
 * Upcoming events (including any still running today), soonest first, and
 * past events, most recently finished first.
 */
export function splitEvents<T extends Dated>(
  today: string,
  list: T[],
): { upcoming: T[]; past: T[] } {
  const upcoming = list
    .filter((e) => !isPastEvent(e, today))
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = list
    .filter((e) => isPastEvent(e, today))
    .sort((a, b) => (b.endDate ?? b.date).localeCompare(a.endDate ?? a.date));
  return { upcoming, past };
}

/**
 * Events for the homepage strip: up to `n` upcoming (or still running) events,
 * soonest first; with none upcoming, the `n` most recent past events.
 */
export function eventsHighlight<T extends Dated>(
  today: string,
  list: T[],
  n: number,
): { kind: "upcoming" | "recent"; items: T[] } {
  const { upcoming, past } = splitEvents(today, list);
  return upcoming.length
    ? { kind: "upcoming", items: upcoming.slice(0, n) }
    : { kind: "recent", items: past.slice(0, n) };
}

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const weekdayDayMonth = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const dayMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/**
 * "Wed 21 Oct" for one day, "26–30 Oct" for a range within a month,
 * "30 Oct – 2 Nov" across months.
 */
export function formatEventDate(event: Dated) {
  if (!event.endDate || event.endDate === event.date)
    return weekdayDayMonth.format(utc(event.date)).replace(",", "");
  const start = utc(event.date);
  const end = utc(event.endDate);
  return start.getUTCMonth() === end.getUTCMonth() &&
    start.getUTCFullYear() === end.getUTCFullYear()
    ? `${start.getUTCDate()}–${dayMonth.format(end)}`
    : `${dayMonth.format(start)} – ${dayMonth.format(end)}`;
}
