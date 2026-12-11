import { Label } from "@/components/ui";
import { partners } from "@/lib/content";

export function Partners() {
  if (partners.length === 0) return null;
  return (
    <section className="section container partners-section">
      <div className="section-heading reveal">
        <div>
          <Label>WITH THANKS TO</Label>
          <h2>Our partners.</h2>
        </div>
      </div>
      <ul className="partners-grid reveal">
        {partners.map((p) => (
          <li key={p.name}>
            <a
              className="partner-card light-card"
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${p.name} (opens in a new tab)`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.logo} alt="" loading="lazy" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
