import type { Metadata } from "next";
import Image from "next/image";
import { UpcomingEvents, PastEvents } from "@/components/events-list";
import { PageIntro, JoinSection } from "@/components/ui";
import { londonToday, splitEvents } from "@/lib/calendar";
import { eventPhotos, events } from "@/lib/content";
export const metadata: Metadata = { title: "Events" };
export const dynamic = "force-dynamic";
export default function Events() {
  const today = londonToday();
  const { upcoming, past } = splitEvents(today, events);
  return (
    <>
      <PageIntro title="Events">
        <p>
          Talks, workshops and hackathons run by the society. All times are
          London time.
        </p>
      </PageIntro>
      <section
        className="section container upcoming-events"
        aria-labelledby="upcoming-title"
      >
        <div className="section-heading reveal">
          <div>
            <h2 id="upcoming-title">Upcoming</h2>
          </div>
        </div>
        <UpcomingEvents items={upcoming} today={today} />
      </section>
      <section className="section container past-events" aria-labelledby="past-events-title">
        <div className="section-heading reveal">
          <div>
            <h2 id="past-events-title">Past events</h2>
          </div>
        </div>
        <PastEvents items={past} today={today} />
        <div className="past-grid reveal">
          {eventPhotos.map((p, i) => (
            <Image
              key={p.src}
              className={i === 0 ? "past-photo past-lead" : "past-photo"}
              style={{
                objectPosition: p.position,
                ["--photo-aspect" as string]: p.aspect,
              }}
              src={p.src}
              alt={p.alt}
              width={p.width}
              height={p.height}
              sizes={
                i === 0
                  ? "(min-width: 1352px) 1240px, calc(100vw - 72px)"
                  : "(min-width: 1352px) 400px, (min-width: 640px) calc((100vw - 160px) / 3), calc(100vw - 40px)"
              }
            />
          ))}
        </div>
      </section>
      <JoinSection />
    </>
  );
}
