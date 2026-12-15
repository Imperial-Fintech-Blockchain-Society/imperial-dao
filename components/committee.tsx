"use client";
import { useState } from "react";
import { Users } from "lucide-react";
import { LinkedInIcon } from "./linkedin-icon";
import { committee, hasPastCommittee } from "@/lib/committee";
import { EmptyState } from "./ui";
export function Committee() {
  const [tab, setTab] = useState("Current committee");
  // The tabs only exist once there is a past committee to switch to.
  const showTabs = hasPastCommittee(committee);
  const current = !showTabs || tab === "Current committee";
  const people = committee.filter((p) => p.current === current);
  return (
    <>
      {showTabs && (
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
      )}
      {people.length ? (
        <div className="people-grid reveal">
          {people.map((p) => (
            <article className="person light-card" key={`${p.name}-${p.year}`}>
              <span className="person-initials">
                {p.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </span>
              <span className="micro">{p.year}</span>
              <div className="person-name">
                <h3>{p.name}</h3>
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
            </article>
          ))}
        </div>
      ) : (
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
      )}
    </>
  );
}
