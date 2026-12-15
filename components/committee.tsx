"use client";
import { useLayoutEffect, useRef, useState, type Ref } from "react";
import { Users } from "lucide-react";
import { LinkedInIcon } from "./linkedin-icon";
import {
  committee,
  hasPastCommittee,
  splitCommittee,
  type CommitteeMember,
} from "@/lib/committee";
import { EmptyState } from "./ui";

function PersonCard({
  p,
  heading: Heading,
  cardRef,
}: {
  p: CommitteeMember;
  heading: "h3" | "h4";
  cardRef?: Ref<HTMLElement>;
}) {
  return (
    <article className="person light-card" ref={cardRef}>
      <span className="person-initials">
        {p.name
          .split(" ")
          .map((n) => n[0])
          .join("")}
      </span>
      <span className="micro">{p.year}</span>
      <div className="person-name">
        <Heading>{p.name}</Heading>
        {p.linkedin && (
          <a
            className="person-linkedin"
            href={p.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${p.name} on LinkedIn (opens in a new tab)`}
          >
            <LinkedInIcon size={20} />
          </a>
        )}
      </div>
      <p>{p.role}</p>
      {p.note && <p className="person-note">{p.note}</p>}
    </article>
  );
}

export function Committee() {
  const [tab, setTab] = useState("Current committee");
  // The tabs only exist once there is a past committee to switch to.
  const showTabs = hasPastCommittee(committee);
  const current = !showTabs || tab === "Current committee";
  const { society, dao, lead } = splitCommittee(
    committee.filter((p) => p.current === current),
  );

  // The line from the DAO lead's card to the ImperialDAO committee: measured
  // from the real layout so it follows the card at every grid width.
  const treeRef = useRef<HTMLDivElement>(null);
  const leadRef = useRef<HTMLElement>(null);
  const daoRef = useRef<HTMLElement>(null);
  const [line, setLine] = useState<{ d: string; x: number; y: number } | null>(
    null,
  );
  useLayoutEffect(() => {
    const tree = treeRef.current;
    const leadCard = leadRef.current;
    const daoBox = daoRef.current;
    if (!tree || !leadCard || !daoBox) {
      setLine(null);
      return;
    }
    const draw = () => {
      const t = tree.getBoundingClientRect();
      const l = leadCard.getBoundingClientRect();
      const d = daoBox.getBoundingClientRect();
      const x = l.left + l.width / 2 - t.left;
      const top = l.bottom - t.top;
      const start = d.top - t.top;
      const end = d.bottom - t.top; // the line is the section's whole rule
      const mid = top + (start - top) / 2;
      const rule = d.left - t.left + 0.75; // centre of the 1.5px left rule
      // Rounded elbows: down from the card, across, then down into the rule.
      const r = Math.max(0, Math.min(14, (x - rule) / 2, (start - top) / 2));
      setLine({
        d:
          `M${x} ${top}V${mid - r}` +
          `Q${x} ${mid} ${x - r} ${mid}` +
          `H${rule + r}` +
          `Q${rule} ${mid} ${rule} ${mid + r}` +
          `V${end}`,
        x,
        y: top,
      });
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(tree);
    return () => ro.disconnect();
  }, [current, lead, dao.length]);

  if (!society.length && !dao.length) {
    return (
      <>
        <Tabs show={showTabs} tab={tab} setTab={setTab} />
        <EmptyState
          title={
            current
              ? "Meet the committee, soon."
              : "Our story is still being collected."
          }
          icon={<Users size={26} aria-hidden="true" />}
        >
          {current
            ? "The current committee directory will be published here once confirmed. In the meantime, meet the society through our community."
            : "Past committee members will be recognised here as we bring our society archive together."}
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <Tabs show={showTabs} tab={tab} setTab={setTab} />
      <div className="committee-tree reveal" ref={treeRef}>
        <div className="people-grid">
          {society.map((p) => (
            <PersonCard
              p={p}
              heading="h3"
              key={`${p.name}-${p.role}-${p.year}`}
              cardRef={p === lead ? leadRef : undefined}
            />
          ))}
        </div>
        {dao.length > 0 && (
          <section
            className={`dao-committee${line ? " is-connected" : ""}`}
            ref={daoRef}
            aria-labelledby="dao-committee-title"
          >
            <div className="committee-group-head">
              <h3 id="dao-committee-title">
                ImperialDAO Committee{" "}
                {/* Decorative: the heading names the DAO. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="committee-mark committee-mark-shield"
                  src="/brand/shield-navy.svg"
                  alt=""
                  width={34}
                  height={46}
                />
              </h3>
              <p>Sits under the Fintech &amp; Blockchain Society.</p>
            </div>
            <div className="people-grid">
              {dao.map((p) => (
                <PersonCard
                  p={p}
                  heading="h4"
                  key={`${p.name}-${p.role}-${p.year}`}
                />
              ))}
            </div>
          </section>
        )}
        {line && (
          <svg className="committee-connector" aria-hidden="true">
            <path d={line.d} />
            <circle cx={line.x} cy={line.y} r={3.5} />
          </svg>
        )}
      </div>
    </>
  );
}

function Tabs({
  show,
  tab,
  setTab,
}: {
  show: boolean;
  tab: string;
  setTab: (t: string) => void;
}) {
  if (!show) return null;
  return (
    <div className="tabs" role="group" aria-label="Committee archive">
      {["Current committee", "Past committees"].map((t) => (
        <button
          className={tab === t ? "active" : ""}
          onClick={() => setTab(t)}
          key={t}
          aria-pressed={tab === t}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
