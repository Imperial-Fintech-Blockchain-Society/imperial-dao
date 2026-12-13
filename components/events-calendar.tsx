"use client";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  MapPin,
  Clock,
} from "lucide-react";
import { events } from "@/lib/content";
import {
  calendarDays,
  dateKey,
  eventOccursOn,
  eventOccursInMonth,
  initialMonth,
  isPastEvent,
  nearestMonthWithEvents,
} from "@/lib/calendar";
import { EmptyState } from "./ui";
const categories = ["All events", "Trading", "Engineering", "Community"];
export function EventsCalendar({ today }: { today: string }) {
  const [year, month] = today.split("-").map(Number);
  // Opens on the current month if it has events, else the next month with an
  // upcoming one, else the most recent month that had events.
  const [view, setView] = useState(() => initialMonth(today, events));
  const [filter, setFilter] = useState("All events");
  const [selected, setSelected] = useState<string | null>(null);
  const monthName = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(view.year, view.month, 1)));
  const monthEvents = events
    .filter(
      (e) =>
        eventOccursInMonth(e, view.year, view.month) &&
        (filter === "All events" || e.type === filter),
    )
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
    );
  const shown = monthEvents.filter(
    (e) => !selected || eventOccursOn(e, selected),
  );
  // For an empty month view: the closest month (either side) that has events.
  const nearest =
    !selected && monthEvents.length === 0
      ? nearestMonthWithEvents(
          view,
          events.filter((e) => filter === "All events" || e.type === filter),
        )
      : null;
  const monthLabel = (m: { year: number; month: number }) =>
    new Intl.DateTimeFormat("en-GB", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(m.year, m.month, 1)));
  function move(delta: number) {
    const d = new Date(Date.UTC(view.year, view.month + delta, 1));
    setView({ year: d.getUTCFullYear(), month: d.getUTCMonth() });
    setSelected(null);
  }
  return (
    <>
      <div className="calendar-toolbar">
        <div className="tabs" role="group" aria-label="Filter events">
          {categories.map((f) => (
            <button
              key={f}
              aria-pressed={f === filter}
              className={f === filter ? "active" : ""}
              onClick={() => {
                setFilter(f);
                setSelected(null);
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <span className="micro">ALL TIMES / EUROPE, LONDON</span>
      </div>
      <div className="calendar-layout reveal">
        <div className="calendar">
          <div className="calendar-header">
            <h3 aria-live="polite">{monthName}</h3>
            <div>
              <button
                className="today-button"
                onClick={() => {
                  setView({ year, month: month - 1 });
                  setSelected(null);
                }}
              >
                Today
              </button>
              <button aria-label="Previous month" onClick={() => move(-1)}>
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button aria-label="Next month" onClick={() => move(1)}>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="calendar-grid">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <span className="weekday micro" key={d}>
                {d}
              </span>
            ))}
            {calendarDays(view.year, view.month).map((day, i) => {
              const key = day ? dateKey(view.year, view.month, day) : "";
              const dayEvents = monthEvents.filter((e) =>
                eventOccursOn(e, key),
              );
              return day ? (
                <button
                  key={i}
                  className={`calendar-day ${key === today ? "is-today" : ""} ${key === selected ? "selected" : ""}`}
                  aria-label={`${day} ${monthName}${key === today ? ", today" : ""}, ${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}`}
                  aria-current={key === selected ? "date" : undefined}
                  // Clicking the selected day again keeps it selected; "Show the
                  // full month" is the one way back, so the agenda never flips
                  // between the day and month views on a repeat click.
                  onClick={() => setSelected(key)}
                >
                  <span>{day}</span>
                  {dayEvents.length > 0 && (
                    <span className="event-dots">
                      {dayEvents.slice(0, 3).map((e, j) => (
                        <i
                          key={j}
                          className={`event-dot ${e.type.toLowerCase()}`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              ) : (
                <div className="calendar-day blank" key={i} />
              );
            })}
          </div>
        </div>
        <aside className="event-agenda">
          <div className="agenda-title">
            <span className="micro">
              {selected
                ? new Intl.DateTimeFormat("en-GB", {
                    day: "numeric",
                    month: "long",
                    timeZone: "UTC",
                  }).format(new Date(selected))
                : "THIS MONTH"}
            </span>
            <span className="micro" aria-live="polite">
              {shown.length} {shown.length === 1 ? "EVENT" : "EVENTS"}
            </span>
          </div>
          {shown.length ? (
            shown.map((e, i) => {
              // A finished event drops its "to be announced" rows: they only
              // make sense before it happens.
              const past = isPastEvent(e, today);
              return (
              <article
                className={`event-card${past ? " is-past" : ""}`}
                key={`${e.date}-${i}`}
              >
                <span className="micro">
                  {e.type} /{" "}
                  {new Intl.DateTimeFormat("en-GB", {
                    day: "numeric",
                    month: "short",
                    timeZone: "UTC",
                  }).format(new Date(e.date))}
                  {e.endDate &&
                    ` – ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(e.endDate))}`}
                  {past && <span className="event-past"> · Past event</span>}
                </span>
                <h3>{e.title}</h3>
                {e.description && (
                  <p className="event-description">{e.description}</p>
                )}
                {!(past && e.time === "To be announced") && (
                  <p>
                    <Clock size={14} aria-hidden="true" />
                    {e.time === "To be announced"
                      ? "Time to be announced"
                      : e.time}
                  </p>
                )}
                {!(past && e.location === "To be announced") && (
                  <p>
                    <MapPin size={14} aria-hidden="true" />
                    {e.location === "To be announced"
                      ? "Venue to be announced"
                      : e.location}
                  </p>
                )}
                {e.url && (
                  <a className="text-link" href={e.url}>
                    Event details <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
              </article>
              );
            })
          ) : (
            <EmptyState
              icon={<CalendarDays size={25} aria-hidden="true" />}
              title={
                selected ? "No events on this day." : "Nothing scheduled this month"
              }
              action={
                nearest && (
                  <button
                    className="text-link agenda-jump"
                    onClick={() => setView(nearest)}
                  >
                    {(nearest.year * 12 + nearest.month <
                      view.year * 12 + view.month) && (
                      <ArrowLeft size={16} aria-hidden="true" />
                    )}
                    See events in {monthLabel(nearest)}
                    {(nearest.year * 12 + nearest.month >
                      view.year * 12 + view.month) && (
                      <ArrowRight size={16} aria-hidden="true" />
                    )}
                  </button>
                )
              }
            >
              {selected
                ? "No events are listed for this day. Select another date or join our community for the latest updates."
                : "New events are announced on WhatsApp."}
            </EmptyState>
          )}
          {selected && (
            <button
              className="text-link agenda-reset"
              onClick={() => setSelected(null)}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Show the full month
            </button>
          )}
        </aside>
      </div>
    </>
  );
}
