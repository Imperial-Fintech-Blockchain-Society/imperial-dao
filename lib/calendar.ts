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
