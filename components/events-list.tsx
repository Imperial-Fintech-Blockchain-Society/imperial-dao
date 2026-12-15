import { ArrowUpRight } from "lucide-react";
import { links, type SocietyEvent } from "@/lib/content";
import { formatEventDate } from "@/lib/calendar";

const TBA = "To be announced";
// Past events shown before the rest fold under "Show all past events".
const PAST_VISIBLE = 3;

function EventRow({ e, past }: { e: SocietyEvent; past?: boolean }) {
  const known = [e.time, e.location].filter((v) => v && v !== TBA);
  return (
    <li className={past ? "event-row is-past" : "event-row"}>
      <time className="event-row-date" dateTime={e.date}>
        {formatEventDate(e)}
      </time>
      <div className="event-row-main">
        <h3>{e.title}</h3>
        {!past && (
          <p className="event-row-meta">
            {known.length ? known.join(" · ") : "Time and venue to be announced"}
          </p>
        )}
        {!past && e.description && (
          <p className="event-row-description">{e.description}</p>
        )}
        {e.url && (
          <a
            className="text-link"
            href={e.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${e.title}: event details (opens in a new tab)`}
          >
            Event details <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </div>
      <span className="event-row-type">{e.type}</span>
    </li>
  );
}

/** Upcoming events, soonest first, or a short note when none are scheduled. */
export function UpcomingEvents({ items }: { items: SocietyEvent[] }) {
  if (!items.length)
    return (
      <div className="events-none reveal">
        <p>Nothing scheduled right now.</p>
        <a
          className="text-link"
          href={links.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
        >
          Join the WhatsApp to hear first{" "}
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    );
  return (
    <ol className="event-list reveal">
      {items.map((e) => (
        <EventRow e={e} key={`${e.date}-${e.title}`} />
      ))}
    </ol>
  );
}

/** Past events, latest first; older ones fold away. Renders nothing if none. */
export function PastEvents({ items }: { items: SocietyEvent[] }) {
  if (!items.length) return null;
  const shown = items.slice(0, PAST_VISIBLE);
  const rest = items.slice(PAST_VISIBLE);
  return (
    <div className="past-list reveal">
      <ol className="event-list">
        {shown.map((e) => (
          <EventRow e={e} past key={`${e.date}-${e.title}`} />
        ))}
      </ol>
      {rest.length > 0 && (
        <details className="events-more">
          <summary>Show all past events ({items.length})</summary>
          <ol className="event-list">
            {rest.map((e) => (
              <EventRow e={e} past key={`${e.date}-${e.title}`} />
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
