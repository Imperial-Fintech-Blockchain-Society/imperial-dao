import Image from "next/image";
import {
  ArrowUpRight,
  Clock,
  Code,
  MapPin,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";
import { links, type SocietyEvent } from "@/lib/content";
import { eventDateLabel, relativeDay } from "@/lib/calendar";

const TBA = "To be announced";
// Past events shown before the rest fold under "Show all past events".
const PAST_VISIBLE = 3;

const typeIcon: Record<SocietyEvent["type"], LucideIcon> = {
  Trading: TrendingUp,
  Engineering: Code,
  Community: Users,
};

const known = (v: string) => (v && v !== TBA ? v : null);


function EventItem({
  e,
  today,
  past,
}: {
  e: SocietyEvent;
  today: string;
  past?: boolean;
}) {
  const { day, weekday } = eventDateLabel(e);
  const soon = past ? null : relativeDay(e, today);
  const Icon = typeIcon[e.type];
  return (
    <li className={past ? "timeline-item is-past" : "timeline-item"}>
      <time className="timeline-date" dateTime={e.date}>
        <span className="timeline-day">{day}</span>
        <span className="timeline-weekday">{weekday}</span>
      </time>
      <span className="timeline-dot" aria-hidden="true" />
      <article className="event-card">
        <div className="event-card-body">
          <p className="event-card-time">
            {soon && <span className="event-soon">{soon}</span>}
            {known(e.time) ?? "Time to be announced"}
          </p>
          <h3>{e.title}</h3>
          <ul className="event-card-facts">
            <li>
              <Icon size={16} aria-hidden="true" />
              {e.type}
            </li>
            <li>
              <MapPin size={16} aria-hidden="true" />
              {known(e.location) ?? "Venue to be announced"}
            </li>
          </ul>
          {!past && e.description && (
            <p className="event-card-description">{e.description}</p>
          )}
          {e.url && (
            <a
              className={past ? "text-link" : "button event-register"}
              href={e.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${past ? "Event details" : "Register"} for ${e.title} (opens in a new tab)`}
            >
              {past ? "Event details" : "Register"}{" "}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
        {e.image && (
          <Image
            className="event-cover"
            src={e.image.src}
            alt={e.image.alt}
            width={240}
            height={240}
            sizes="(max-width: 760px) 96px, 160px"
          />
        )}
      </article>
    </li>
  );
}

/** Upcoming events on a dated timeline, or a short note when none are scheduled. */
export function UpcomingEvents({
  items,
  today,
}: {
  items: SocietyEvent[];
  today: string;
}) {
  if (!items.length)
    return (
      <div className="events-none reveal">
        <Clock size={22} strokeWidth={1.5} aria-hidden="true" />
        <div>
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
      </div>
    );
  return (
    <ol className="timeline reveal">
      {items.map((e) => (
        <EventItem e={e} today={today} key={`${e.date}-${e.title}`} />
      ))}
    </ol>
  );
}

/** Past events, latest first; older ones fold away. Renders nothing if none. */
export function PastEvents({
  items,
  today,
}: {
  items: SocietyEvent[];
  today: string;
}) {
  if (!items.length) return null;
  const shown = items.slice(0, PAST_VISIBLE);
  const rest = items.slice(PAST_VISIBLE);
  return (
    <div className="past-list reveal">
      <ol className="timeline">
        {shown.map((e) => (
          <EventItem e={e} today={today} past key={`${e.date}-${e.title}`} />
        ))}
      </ol>
      {rest.length > 0 && (
        <details className="events-more">
          <summary>Show all past events ({items.length})</summary>
          <ol className="timeline">
            {rest.map((e) => (
              <EventItem e={e} today={today} past key={`${e.date}-${e.title}`} />
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
