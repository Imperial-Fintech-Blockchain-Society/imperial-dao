import type { Metadata } from "next";
import { EventsCalendar } from "@/components/events-calendar";
import { PageIntro, JoinSection, Label } from "@/components/ui";
import { londonToday } from "@/lib/calendar";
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
            <Label>COME ALONG</Label>
            <h2>See what’s next.</h2>
          </div>
        </div>
        <EventsCalendar today={londonToday()} />
      </section>
      <JoinSection />
    </>
  );
}
