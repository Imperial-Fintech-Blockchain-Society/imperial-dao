import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Code2,
  GitBranch,
} from "lucide-react";
import { TradingArt, EngineeringArt } from "@/components/art";
import { HeroCrest } from "@/components/crest/hero-crest";
import { BlockNetwork } from "@/components/hero/block-network";
import { Button, JoinSection, Label } from "@/components/ui";
import { MagneticSpan } from "@/components/motion/magnetic";
import { StatementBand } from "@/components/statement-band";
import { Partners } from "@/components/partners";
import { links } from "@/lib/content";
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
            A community of curious minds at Imperial College London.
            <br className="desktop-break" /> Exploring markets. Engineering
            ideas. Shaping what’s next.
          </p>
          <div className="hero-actions">
            <Button href={links.membership}>Find your place</Button>
            <Link className="text-link" href="/about">
              Meet ImperialDAO <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <HeroCrest />
        <a className="scroll-cue micro" href="#divisions">
          <ArrowDown size={14} /> SCROLL TO EXPLORE
        </a>
        <span className="hero-side micro">
          INDEPENDENT THINKING. COLLECTIVE PROGRESS.
        </span>
      </section>
      <div className="manifesto-strip">
        <div className="container">
          <span>STUDENT LED</span>
          <span className="strip-star">✳</span>
          <span>RESEARCH DRIVEN</span>
          <span className="strip-star">✳</span>
          <span>OPEN BY DESIGN</span>
          <span className="strip-star">✳</span>
          <span>BUILT TOGETHER</span>
        </div>
      </div>
      <section className="section container" id="divisions">
        <div className="section-heading reveal">
          <div>
            <Label>FIND YOUR DIRECTION</Label>
            <h2>
              Two divisions.
              <br />
              One shared curiosity.
            </h2>
          </div>
          <p>
            Whether you follow the markets or write the code,
            <br className="desktop-break" /> there’s a place for you here.
          </p>
        </div>
        <div className="division-grid reveal">
          <Link
            className="division-card light-card trading-card"
            href="/research"
          >
            <div className="card-top">
              <span className="micro">01 / TRADING</span>
              <MagneticSpan className="circle-arrow">
                <ArrowUpRight size={21} />
              </MagneticSpan>
            </div>
            <div className="card-art">
              <TradingArt />
            </div>
            <h3>Question the market.</h3>
            <p>
              Turn financial and crypto research into investment theses. Publish
              your thinking and put it to the test with our paper fund.
            </p>
            <div className="card-bottom">
              <span>Research · Investment pitches · Paper trading</span>
              <ArrowRight size={18} />
            </div>
          </Link>
          <Link
            className="division-card light-card engineering-card"
            href="/software"
          >
            <div className="card-top">
              <span className="micro">02 / ENGINEERING</span>
              <MagneticSpan className="circle-arrow">
                <ArrowUpRight size={21} />
              </MagneticSpan>
            </div>
            <div className="card-art">
              <EngineeringArt />
            </div>
            <h3>Build what comes next.</h3>
            <p>
              Develop IFBS Consensus, our member-led pitching and voting
              platform. Build off-chain today. Explore Solana for tomorrow.
            </p>
            <div className="card-bottom">
              <span>Off-chain · On-chain · Open-source ambition</span>
              <ArrowRight size={18} />
            </div>
          </Link>
        </div>
        <p className="section-footnote">
          <span className="status-dot" /> Real research. Simulated capital. Our
          paper fund never uses real money.
        </p>
      </section>
      <StatementBand />
      <section className="consensus-section">
        <div className="container consensus-layout">
          <div className="reveal">
            <Label light>OUR IDEAS, IN CONSENSUS</Label>
            <h2>
              Good ideas deserve
              <br />a collective voice.
            </h2>
            <p>
              Meet IFBS Consensus. A place for members to share investment
              pitches, weigh the research, and vote on the ideas they believe
              in.
            </p>
            <div className="consensus-actions">
              <Button href={links.consensus}>Explore IFBS Consensus</Button>
              <Link href="/software" className="text-link">
                The engineering roadmap <ArrowUpRight size={17} />
              </Link>
            </div>
            <div className="consensus-labels">
              <span>
                <i className="status-dot" /> OFF-CHAIN TODAY
              </span>
              <span>
                <GitBranch size={13} /> SOLANA ON THE HORIZON
              </span>
            </div>
          </div>
          <div
            className="consensus-diagram"
            aria-label="IFBS Consensus workflow: research, pitch, discuss, and vote"
          >
            <div className="diagram-heading">
              <Code2 size={17} />
              <span>IFBS / CONSENSUS</span>
              <span className="diagram-live">MEMBER LED</span>
            </div>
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
              <div className="diagram-step" key={step.n}>
                <span className="step-number">{step.n}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
                <ArrowDown size={16} />
              </div>
            ))}
            <div className="diagram-footer">
              <span className="status-dot" /> BETTER DECISIONS, TOGETHER.
            </div>
          </div>
        </div>
      </section>
      <section className="section container explore-section">
        <div className="section-heading reveal">
          <div>
            <Label>BEYOND THE FEED</Label>
            <h2>Stay curious. Get involved.</h2>
          </div>
          <Link className="text-link" href="/events">
            Explore our events <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="explore-rows reveal">
          <Link href="/research">
            <span className="micro">01</span>
            <div>
              <h3>Ideas worth sharing.</h3>
              <p>
                Research articles, investment pitches, and the thinking behind
                them.
              </p>
            </div>
            <span className="row-label micro">THE RESEARCH ARCHIVE</span>
            <ArrowUpRight />
          </Link>
          <Link href="/events">
            <span className="micro">02</span>
            <div>
              <h3>Better in good company.</h3>
              <p>
                Find the next opportunity to learn, build, and meet the
                community.
              </p>
            </div>
            <span className="row-label micro">
              <CalendarDays size={14} /> THE SOCIETY CALENDAR
            </span>
            <ArrowUpRight />
          </Link>
          <Link href="/about">
            <span className="micro">03</span>
            <div>
              <h3>The people behind the ideas.</h3>
              <p>
                Get to know our society and the committees that move it forward.
              </p>
            </div>
            <span className="row-label micro">MEET IMPERIALDAO</span>
            <ArrowUpRight />
          </Link>
        </div>
      </section>
      <Partners />
      <JoinSection />
    </>
  );
}
