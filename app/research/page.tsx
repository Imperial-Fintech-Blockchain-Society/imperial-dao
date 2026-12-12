import type { Metadata } from "next";
import { PageIntro, Label, JoinSection } from "@/components/ui";
import { ResearchLibrary } from "@/components/research-library";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import { links } from "@/lib/content";
export const metadata: Metadata = { title: "Research" };
export default function Research() {
  return (
    <>
      <PageIntro
        label="THE RESEARCH DESK"
        title={
          <>
            Independent thinking.
            <br />
            <span>Shared conviction.</span>
          </>
        }
      >
        <p>
          Our trading division explores finance and crypto through research,
          investment pitches, and open discussion. This is where we share the
          thinking behind our ideas.
        </p>
      </PageIntro>
      <section className="container research-context">
        <div>
          <FlaskConical size={25} aria-hidden="true" />
          <div>
            <h2>Real thinking. Paper capital.</h2>
            <p>
              Our paper fund lets members test crypto investment theses with
              simulated capital. No real money is invested.
            </p>
          </div>
        </div>
        <a className="text-link" href={links.consensus}>
          Pitch on Consensus <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </section>
      <section className="section container">
        <div className="section-heading reveal">
          <div>
            <Label>THE ARCHIVE</Label>
            <h2>Research, in the open.</h2>
          </div>
        </div>
        <ResearchLibrary />
      </section>
      <JoinSection />
    </>
  );
}
