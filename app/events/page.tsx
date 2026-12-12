import type { Metadata } from "next";
import Image from "next/image";
import { EventsCalendar } from "@/components/events-calendar";
import { PageIntro, JoinSection } from "@/components/ui";
import { londonToday } from "@/lib/calendar";
import { eventPhotos } from "@/lib/content";
export const metadata: Metadata = { title: "Events" };
export const dynamic = "force-dynamic";
export default function Events() {
  return (
    <>
      <PageIntro title="Events">
        <p>
          Talks, workshops and hackathons run by the society. All times are
          London time.
        </p>
      </PageIntro>
      <section className="section container calendar-section">
        <div className="section-heading reveal">
          <div>
            <h2>Calendar</h2>
          </div>
        </div>
        <EventsCalendar today={londonToday()} />
      </section>
      <section className="section container past-events" aria-labelledby="past-events-title">
        <div className="section-heading reveal">
          <div>
            <h2 id="past-events-title">Past events</h2>
          </div>
        </div>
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
