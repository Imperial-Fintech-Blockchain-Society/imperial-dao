import Link from "next/link";
import { ArrowDown, ArrowRight, Code2 } from "lucide-react";
import { TradingArt, EngineeringArt } from "@/components/art";
import { FundPanel } from "@/components/fund-panel";
import { HeroCrest } from "@/components/crest/hero-crest";
import { BlockNetwork } from "@/components/hero/block-network";
import { Button, JoinSection, Label } from "@/components/ui";
import { StatementBand } from "@/components/statement-band";
import { Partners } from "@/components/partners";
import { EventsStrip } from "@/components/events-strip";
import { joinPhoto, links } from "@/lib/content";
export default function Home() {
  return (
    <>
      <section className="hero container">
        <BlockNetwork />
        <div className="hero-copy">
          <Label>IMPERIAL FINTECH &amp; BLOCKCHAIN SOCIETY</Label>
          <h1>
            Research the
            <br />
            future.
            <br />
            <span>Build it together.</span>
          </h1>
          <p>
            Imperial College London’s fintech and blockchain society. We
            research markets, pitch ideas, and build IFBS Consensus, our
            members’ pitching and voting app.
          </p>
          <div className="hero-actions">
            <Button href={links.membership}>Become a member</Button>
            <Link className="text-link" href="/about">
              Meet ImperialDAO <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <HeroCrest />
        <a className="scroll-cue micro" href="#divisions">
          <ArrowDown size={14} aria-hidden="true" /> SCROLL TO EXPLORE
        </a>
      </section>
      <section className="section container" id="divisions">
        <div className="section-heading reveal">
          <div>
            <h2>Trading and engineering</h2>
          </div>
          <p>
            Trading turns research into investment pitches. Engineering builds
            the app those pitches live in.
          </p>
        </div>
        <div className="division-grid reveal">
          <Link
            className="division-card light-card trading-card"
            href="/research"
          >
            <div className="card-top">
              <span className="micro">TRADING</span>
            </div>
            <div className="card-art">
              <TradingArt />
            </div>
            <h3>Research and pitch investments</h3>
            <p>
              Turn financial and crypto research into investment theses. Publish
              your thinking and put it to the test with our paper fund.
            </p>
            <div className="card-bottom">
              <span>Research · Investment pitches · Paper trading</span>
              <ArrowRight size={18} aria-hidden="true" />
            </div>
          </Link>
          <Link
            className="division-card light-card engineering-card"
            href="/software"
          >
            <div className="card-top">
              <span className="micro">ENGINEERING</span>
            </div>
            <div className="card-art">
              <EngineeringArt />
            </div>
            <h3>Build IFBS Consensus</h3>
            <p>
              Work on IFBS Consensus, our member-led pitching and voting
              platform. It runs as a web app today; a Solana version is
              planned.
            </p>
            <div className="card-bottom">
              <span>Web app · Solana (planned) · Open source</span>
              <ArrowRight size={18} aria-hidden="true" />
            </div>
          </Link>
        </div>
      </section>
      <StatementBand />
      <EventsStrip />
      <section className="consensus-section">
        <div className="container consensus-layout">
          <div className="reveal">
            <h2>How a pitch becomes a vote</h2>
            <p>
              IFBS Consensus is where members post investment pitches, read the
              research behind them and vote.
            </p>
            <div className="consensus-actions">
              <Button href={links.consensus}>Explore IFBS Consensus</Button>
              <Link href="/software" className="text-link">
                The engineering roadmap{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <FundPanel />
          </div>
          <figure
            className="consensus-diagram"
            aria-label="IFBS Consensus workflow: research, pitch, discuss, and vote"
          >
            <figcaption className="diagram-heading">
              <Code2 size={17} aria-hidden="true" />
              <span>IFBS / CONSENSUS</span>
            </figcaption>
            <ol className="diagram-steps">
            {[
              {
                n: "01",
                title: "Research",
                desc: "Find the thesis. Challenge assumptions.",
              },
              {
                n: "02",
                title: "Pitch",
                desc: "Bring your investment idea to the society.",
              },
              {
                n: "03",
                title: "Discuss & vote",
                desc: "Learn from different perspectives.",
              },
            ].map((step) => (
              <li className="diagram-step" key={step.n}>
                <span className="step-number" aria-hidden="true">
                  {step.n}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
                <ArrowDown size={16} aria-hidden="true" />
              </li>
            ))}
            </ol>
          </figure>
        </div>
      </section>
      <Partners />
      <JoinSection photo={joinPhoto} />
    </>
  );
}
