import type { Metadata } from "next";
import { PageIntro, JoinSection } from "@/components/ui";
import { ResearchLibrary } from "@/components/research-library";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import { links, research } from "@/lib/content";
export const metadata: Metadata = { title: "Research" };
export default function Research() {
  return (
    <>
      <PageIntro title="Research">
        <p>
          Research articles, investment pitches and slides from the trading
          division will be published here.
        </p>
      </PageIntro>
      <section className="container research-context">
        <div>
          <FlaskConical size={25} aria-hidden="true" />
          <p className="lead">
            <strong>The paper fund:</strong> test a thesis with simulated
            capital.
          </p>
        </div>
        <a className="text-link" href={links.consensus}>
          Pitch on Consensus <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </section>
      {research.length > 0 ? (
        <section className="section container">
          <div className="section-heading reveal">
            <div>
              <h2>Publications</h2>
            </div>
          </div>
          <ResearchLibrary />
        </section>
      ) : (
        <section className="section container">
          <p className="research-empty">
            Nothing published yet. Member research, investment pitches and
            slides will appear here. Until then, pitches live on IFBS
            Consensus.
          </p>
        </section>
      )}
      <JoinSection />
    </>
  );
}
