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

/**
 * The month the events calendar opens on (month is 0-based). The current month
 * if it has any event; otherwise the next month holding an event that has not
 * ended; with nothing upcoming, the current month (which then shows its
 * empty-month copy).
 */
export function initialMonth(
  today: string,
  list: { date: string; endDate?: string }[],
): { year: number; month: number } {
  const [year, month] = today.split("-").map(Number);
  const current = { year, month: month - 1 };
  if (list.some((e) => eventOccursInMonth(e, current.year, current.month)))
    return current;
  const upcoming = list
    .filter((e) => (e.endDate ?? e.date) >= today)
    .map((e) => (e.date > today ? e.date : today))
    .sort()[0];
  if (!upcoming) return current;
  const [uy, um] = upcoming.split("-").map(Number);
  return { year: uy, month: um - 1 };
}
