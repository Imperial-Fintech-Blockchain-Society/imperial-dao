export function calendarDays(year: number, month: number): (number | null)[] {
  const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: count }, (_, i) => i + 1),
  ];
  while (cells.length % 7) cells.push(null);
  return cells;
}
export function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
export function londonToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function eventOccursOn(
  event: { date: string; endDate?: string },
  day: string,
) {
  return event.date <= day && (event.endDate ?? event.date) >= day;
}
export function eventOccursInMonth(
  event: { date: string; endDate?: string },
  year: number,
  month: number,
) {
  const first = dateKey(year, month, 1);
  const last = dateKey(
    year,
    month,
    new Date(Date.UTC(year, month + 1, 0)).getUTCDate(),
  );
  return event.date <= last && (event.endDate ?? event.date) >= first;
}

type Dated = { date: string; endDate?: string };
type Month = { year: number; month: number };
const toMonth = (iso: string): Month => {
  const [y, m] = iso.split("-").map(Number);
  return { year: y, month: m - 1 };
};

/** An event is past once its last day (end date, else date) is before today. */
export function isPastEvent(event: Dated, today: string) {
  return (event.endDate ?? event.date) < today;
}

/**
 * The month the events calendar opens on (month is 0-based). The current month
 * if it has any event; otherwise the next month holding an event that has not
 * ended; with nothing upcoming, the month of the most recent event, so the
 * page never opens on an empty month while events exist. With no events at
 * all, the current month.
 */
export function initialMonth(today: string, list: Dated[]): Month {
  const current = toMonth(today);
  if (list.some((e) => eventOccursInMonth(e, current.year, current.month)))
    return current;
  const upcoming = list
    .filter((e) => !isPastEvent(e, today))
    .map((e) => (e.date > today ? e.date : today))
    .sort()[0];
  if (upcoming) return toMonth(upcoming);
  const latest = list.map((e) => e.endDate ?? e.date).sort().at(-1);
  return latest ? toMonth(latest) : current;
}

/**
 * The month nearest to `from` (either side) that has an event, for the empty
 * month's "go to" link; a tie goes to the later month. Null with no events.
 */
export function nearestMonthWithEvents(from: Month, list: Dated[]): Month | null {
  const index = (m: Month) => m.year * 12 + m.month;
  const months = new Map<number, Month>();
  for (const e of list) {
    const start = toMonth(e.date);
    const end = toMonth(e.endDate ?? e.date);
    for (let i = index(start); i <= index(end); i++)
      months.set(i, { year: Math.floor(i / 12), month: i % 12 });
  }
  const here = index(from);
  let best: number | null = null;
  for (const i of months.keys()) {
    if (i === here) continue;
    const d = Math.abs(i - here);
    const bd = best === null ? Infinity : Math.abs(best - here);
    if (d < bd || (d === bd && i > (best as number))) best = i;
  }
  return best === null ? null : months.get(best)!;
}

/**
 * Events for the homepage strip: up to `n` upcoming (or still running) events,
 * soonest first; with none upcoming, the `n` most recent past events, latest
 * first.
 */
export function eventsHighlight<T extends Dated>(
  today: string,
  list: T[],
  n: number,
): { kind: "upcoming" | "recent"; items: T[] } {
  const upcoming = list
    .filter((e) => !isPastEvent(e, today))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (upcoming.length) return { kind: "upcoming", items: upcoming.slice(0, n) };
  const recent = [...list].sort((a, b) =>
    (b.endDate ?? b.date).localeCompare(a.endDate ?? a.date),
  );
  return { kind: "recent", items: recent.slice(0, n) };
}
