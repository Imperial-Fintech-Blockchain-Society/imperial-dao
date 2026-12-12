import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { links } from "@/lib/content";
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-about">
            <Link
              href="/"
              className="footer-crest"
              aria-label="ImperialDAO home"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/crest-full-paper.svg"
                alt="ImperialDAO crest. Act as one, prosper as many."
                width={150}
                height={230}
              />
            </Link>
            <p>
              Imperial Fintech &amp; Blockchain Society.
              <br />
              Research with conviction. Build with purpose.
            </p>
            {/* Imperial's own artwork, reversed to paper for the navy footer
                (sources: assets/brand/imperial/). Not a link: no endorsement implied. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="footer-imperial"
              src="/brand/imperial-logo-paper.svg"
              alt="Imperial College London"
              width={146}
              height={16}
            />
          </div>
          <div className="footer-links">
            <span className="micro">EXPLORE</span>
            {["About", "Research", "Events", "Software"].map((item) => (
              <Link key={item} href={`/${item.toLowerCase()}`}>
                {item}
              </Link>
            ))}
          </div>
          <div className="footer-links">
            <span className="micro">FIND US ELSEWHERE</span>
            {(
              ["instagram", "linkedin", "x", "youtube", "whatsapp", "github"] as const
            ).map((item) => (
              <a key={item} href={links[item]}>
                {
                  {
                    instagram: "Instagram",
                    linkedin: "LinkedIn",
                    x: "X / Twitter",
                    youtube: "YouTube",
                    whatsapp: "WhatsApp",
                    github: "GitHub",
                  }[item]
                }
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} ImperialDAO</span>
          <span>Student led. Community driven.</span>
          <a href={links.linktree}>
            All our links <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
