import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { events } from "@/lib/content";
import { eventsHighlight, londonToday } from "@/lib/calendar";

const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/**
 * Homepage proof of activity: the next three events, or with none scheduled
 * the three most recent. Renders nothing when there are no events at all.
 */
export function EventsStrip() {
  const { kind, items } = eventsHighlight(londonToday(), events, 3);
  if (!items.length) return null;
  const title = kind === "upcoming" ? "Coming up" : "Recent events";
  return (
    <section
      className="container events-strip"
      aria-labelledby="events-strip-title"
    >
      <div className="section-heading reveal">
        <h2 id="events-strip-title">{title}</h2>
        <Link className="text-link" href="/events">
          All events <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <ol className="events-strip-list reveal">
        {items.map((e) => (
          <li key={`${e.date}-${e.title}`}>
            <time className="events-strip-date" dateTime={e.date}>
              {day.format(new Date(e.date))}
              {e.endDate && ` – ${day.format(new Date(e.endDate))}`}
            </time>
            <span className="events-strip-title">{e.title}</span>
            <span className="events-strip-type">{e.type}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
