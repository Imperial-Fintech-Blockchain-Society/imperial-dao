import type { Metadata } from "next";
import { Committee } from "@/components/committee";
import { JoinSection, PageIntro } from "@/components/ui";
import { TrendingUp, Code2, ArrowUpRight } from "lucide-react";
import Link from "next/link";
export const metadata: Metadata = { title: "About" };
export default function About() {
  return (
    <>
      <PageIntro title="About the society">
        <p>
          We’re ImperialDAO, also known as Imperial Fintech &amp; Blockchain
          Society. A community at Imperial College London for people curious
          about finance, technology, and what happens where they meet.
        </p>
      </PageIntro>
      <section className="container about-statement reveal">
        <h2>What we do</h2>
        <p>
          From an investment thesis to a line of code, our work starts with
          curiosity. Trading and engineering bring different skills to the same
          table: understanding emerging ideas and turning them into something
          useful.
        </p>
      </section>
      <section className="section container">
        <div className="section-heading reveal">
          <div>
            <h2>The two divisions</h2>
          </div>
        </div>
        <div className="about-divisions reveal">
          <article>
            <TrendingUp size={28} aria-hidden="true" />
            <span className="micro">TRADING</span>
            <h3>Trading</h3>
            <p>
              Explore finance and crypto, write research articles, and develop
              investment pitches. Test ideas through our paper fund using
              simulated capital, with no real money at risk.
            </p>
            <Link className="text-link" href="/research">
              Explore research <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </article>
          <article>
            <Code2 size={28} aria-hidden="true" />
            <span className="micro">ENGINEERING</span>
            <h3>Engineering</h3>
            <p>
              Develop IFBS Consensus and the software behind our community. Our
              off-chain division builds the current app, while our on-chain
              division explores its future on Solana. We aim to open-source all
              our software.
            </p>
            <Link className="text-link" href="/software">
              Explore software <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>
      <section className="section container committee-section">
        <div className="section-heading reveal">
          <div>
            <h2>Committee 2026–27</h2>
          </div>
          <p>The students running the society this year.</p>
        </div>
        <Committee />
      </section>
      <JoinSection />
    </>
  );
}
