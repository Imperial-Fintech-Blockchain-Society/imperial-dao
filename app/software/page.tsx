import type { Metadata } from "next";
import { PageIntro, JoinSection, Button } from "@/components/ui";
import { links } from "@/lib/content";
import {
  GitBranch,
  ArrowUpRight,
  Vote,
  Lightbulb,
  MessagesSquare,
} from "lucide-react";
export const metadata: Metadata = { title: "Software" };
export default function Software() {
  return (
    <>
      <PageIntro title="Software">
        <p>
          The engineering division builds IFBS Consensus, the society’s
          pitching and voting app. It runs as a web app today, a Solana version
          is planned, and we aim to open-source all our software.
        </p>
      </PageIntro>
      <section className="container software-feature">
        <div>
          <h2>IFBS Consensus</h2>
          <p>
            The society’s web app for member-created investment pitches and
            community voting. A shared space to put your research forward and
            hear what others think.
          </p>
          <Button href={links.consensus}>Visit ifbsconsensus.com</Button>
          <div className="consensus-labels">
            <span>
              <i className="status-dot" /> CURRENTLY OFF-CHAIN
            </span>
          </div>
        </div>
        <div className="software-workflow">
          {[
            {
              icon: Lightbulb,
              title: "Create a pitch",
              text: "Members turn their research into an investment proposal.",
            },
            {
              icon: MessagesSquare,
              title: "Explore the thinking",
              text: "Read other members’ pitches and consider their ideas.",
            },
            {
              icon: Vote,
              title: "Cast your vote",
              text: "Members vote on the proposals shared with the society.",
            },
          ].map(({ icon: Icon, title, text }, i) => (
            <div key={title}>
              <span className="workflow-icon">
                <Icon size={24} aria-hidden="true" />
              </span>
              <div>
                <span className="micro">0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="section container roadmap-section">
        <div className="section-heading reveal">
          <div>
            <h2>Roadmap</h2>
          </div>
        </div>
        <div className="roadmap reveal">
          {[
            {
              n: "01",
              status: "CURRENT",
              title: "Off-chain Consensus",
              text: "Develop the web app for member investment pitches and voting.",
            },
            {
              n: "02",
              status: "PLANNED",
              title: "Solana integration",
              text: "Explore and develop the move from off-chain to on-chain Consensus.",
            },
            {
              n: "03",
              status: "OUR AMBITION",
              title: "Open-source software",
              text: "Make all our society software open for others to learn from and contribute to.",
            },
          ].map((s) => (
            <article key={s.n}>
              <div>
                <span className="roadmap-number">{s.n}</span>
                <span className="micro">{s.status}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
        <div className="opensource-note">
          <GitBranch size={23} aria-hidden="true" />
          <p>
            Want to contribute? Our code is on{" "}
            <a href={links.github}>GitHub</a>, and the engineering community
            talks on WhatsApp.
          </p>
          <a href={links.whatsapp} className="text-link">
            Join the WhatsApp community{" "}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>
      <JoinSection />
    </>
  );
}
