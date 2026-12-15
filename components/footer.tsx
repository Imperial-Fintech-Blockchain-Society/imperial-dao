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
            <p>Imperial Fintech &amp; Blockchain Society.</p>
            <a className="footer-email" href={`mailto:${links.email}`}>
              {links.email}
            </a>
            {/* Society mark (source: assets/brand/society/, recoloured to paper with the
                outer blocks at reduced opacity to keep its two-tone look) beside Imperial's
                own artwork, reversed to paper (sources: assets/brand/imperial/).
                Not links: no endorsement implied. */}
            <div className="footer-logos">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="footer-society"
                src="/brand/society-logo-paper.svg"
                alt="Imperial Fintech & Blockchain Society logo"
                width={32}
                height={32}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="footer-imperial"
                src="/brand/imperial-logo-paper.svg"
                alt="Imperial College London"
                width={146}
                height={16}
              />
            </div>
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
          <span>© {new Date().getFullYear()} Imperial Fintech &amp; Blockchain Society</span>
          <a href={links.linktree}>
            All our links <ArrowUpRight size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
