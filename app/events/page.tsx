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
      <PageIntro
        label="THE SOCIETY CALENDAR"
        title={
          <>
            Meet minds.
            <br />
            <span>Make connections.</span>
          </>
        }
      >
        <p>
          Keep up with what’s happening across ImperialDAO. Find opportunities
          to explore markets, build with our engineering community, and get to
          know the people behind the ideas.
        </p>
      </PageIntro>
      <section className="section container calendar-section">
        <div className="section-heading reveal">
          <div>
            <h2>See what’s next.</h2>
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
              src={p.src}
              alt={p.alt}
              width={p.width}
              height={p.height}
              sizes={
                i === 0
                  ? "(min-width: 1352px) 1240px, calc(100vw - 72px)"
                  : "(min-width: 1352px) 608px, (min-width: 640px) calc(50vw - 48px), calc(100vw - 40px)"
              }
            />
          ))}
        </div>
      </section>
      <JoinSection />
    </>
  );
}
