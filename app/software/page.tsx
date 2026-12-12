import type { Metadata } from "next";
import { PageIntro, Label, JoinSection, Button } from "@/components/ui";
import { links } from "@/lib/content";
import {
  Code2,
  Blocks,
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
      <PageIntro
        label="THE ENGINEERING DIVISION"
        title={
          <>
            From an idea.
            <br />
            <span>To a working future.</span>
          </>
        }
      >
        <p>
          We build the tools that bring our society’s thinking together. Our
          engineering division spans off-chain development today and a future on
          Solana, with the ambition to make all our software open-source.
        </p>
      </PageIntro>
      <section className="container software-feature">
        <div>
          <Label light>OUR FLAGSHIP PROJECT</Label>
          <h2>
            IFBS
            <br />
            <span>Consensus.</span>
          </h2>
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
      <section className="section container">
        <div className="section-heading reveal">
          <div>
            <Label>TWO SIDES OF ENGINEERING</Label>
            <h2>
              Build today.
              <br />
              Explore tomorrow.
            </h2>
          </div>
        </div>
        <div className="about-divisions reveal">
          <article>
            <Code2 size={29} aria-hidden="true" />
            <span className="micro">OFF-CHAIN / CURRENT PLATFORM</span>
            <h3>The app behind the ideas.</h3>
            <p>
              Our off-chain team develops the current IFBS Consensus web app,
              creating the experience members use to submit investment pitches
              and vote.
            </p>
          </article>
          <article>
            <Blocks size={29} aria-hidden="true" />
            <span className="micro">ON-CHAIN / PLANNED</span>
            <h3>A future on Solana.</h3>
            <p>
              Our on-chain direction is to bring IFBS Consensus onto the Solana
              blockchain. This is a future stage of the project; the platform
              currently operates off-chain.
            </p>
          </article>
        </div>
      </section>
      <section className="section container roadmap-section">
        <div className="section-heading reveal">
          <div>
            <Label>THE DIRECTION OF TRAVEL</Label>
            <h2>Built with the long view.</h2>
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
            Interested in contributing? Join the engineering community to follow
            our work and help shape what comes next.
          </p>
          <a href={links.whatsapp} className="text-link">
            Meet the builders <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>
      <JoinSection />
    </>
  );
}
