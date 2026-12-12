import { statement } from "@/lib/content";

export function StatementBand() {
  return (
    <section className="statement-band" aria-label="Our statement">
      <p className="statement-text reveal">{statement}</p>
    </section>
  );
}
