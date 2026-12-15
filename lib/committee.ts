// The society committee, shown on the About page (/about).
//
// HOW TO UPDATE AT HANDOVER
// 1. Outgoing members: change `current: true` to `current: false`. Don't
//    delete them: they move to the "Past committee" tab, which appears
//    automatically once anyone is marked past.
// 2. New members: add an entry with `current: true` and the new academic
//    year, e.g. "2027–28" (use the en dash – like the entries below).
// 3. Someone staying on in a new role: keep their old entry as past and add
//    a new current entry with the new role and year.
// 4. People appear in the order listed here, so put the President(s) first.
// 5. ImperialDAO committee members get `team: "dao"`. They show in their
//    own section under the society committee, joined by a line from the
//    member marked `leads: "dao"` (the Head of ImperialDAO). `note` adds a
//    small line under the role, e.g. for someone who also sits on the
//    society committee.
// 6. `linkedin` is optional: leave it out and no link is shown. Only add one
//    with that person's permission.
//
// Check with `npm test`, then commit. If nobody is current, the page shows a
// short "to be confirmed" note instead of an empty grid.

export type CommitteeMember = {
  name: string;
  role: string;
  /** Academic year, e.g. "2026–27". */
  year: string;
  /** true = current committee, false = past committee. */
  current: boolean;
  linkedin?: string;
  /** "dao" = ImperialDAO committee. Leave out for the society committee. */
  team?: "society" | "dao";
  /** Set on the society member who leads the ImperialDAO committee. */
  leads?: "dao";
  /** Optional small line under the role. */
  note?: string;
};

export const committee: CommitteeMember[] = [
  {
    name: "Eren Geridonmez",
    role: "Co-president",
    year: "2026–27",
    current: true,
    linkedin: "https://www.linkedin.com/in/eren-geridonmez/",
  },
  {
    name: "May Yu",
    role: "Co-president",
    year: "2026–27",
    current: true,
    linkedin: "https://www.linkedin.com/in/may-yu-1ab136320/",
  },
  {
    name: "Yin Chun",
    role: "Treasurer",
    year: "2026–27",
    current: true,
    linkedin: "https://www.linkedin.com/in/yin-chun-586436370/",
  },
  {
    name: "Zak Nowshadi",
    role: "Head of ImperialDAO",
    year: "2026–27",
    current: true,
    linkedin: "https://www.linkedin.com/in/zak-nowshadi/",
    leads: "dao",
  },
  {
    name: "Qi Z.",
    role: "Head of Marketing",
    year: "2026–27",
    current: true,
    linkedin: "https://www.linkedin.com/in/qi-z-986156384/",
  },
  {
    name: "Kieran Kwa",
    role: "Head of Outreach",
    year: "2026–27",
    current: true,
    linkedin: "https://www.linkedin.com/in/kieran-kwa-06aa5a324/",
  },

  // ImperialDAO committee (sits under the society committee)
  {
    name: "Mohamad Sawas",
    role: "Head of Trading",
    year: "2026–27",
    current: true,
    team: "dao",
    linkedin: "https://www.linkedin.com/in/mohamad-sawas-5b2ba4236/",
  },
  {
    name: "Matteo Cannata",
    role: "Head of Engineering",
    year: "2026–27",
    current: true,
    team: "dao",
    linkedin: "https://www.linkedin.com/in/matteo-c-99381b2a4/",
  },
  {
    name: "Eren Geridonmez",
    role: "Head of Research",
    year: "2026–27",
    current: true,
    team: "dao",
    note: "Also Co-president",
    linkedin: "https://www.linkedin.com/in/eren-geridonmez/",
  },
];

/**
 * Splits one tab's members into the society committee and the ImperialDAO
 * committee. The member who leads the DAO goes last in the society list, so
 * the connecting line drops from the last card with no card beneath it.
 */
export function splitCommittee(list: CommitteeMember[]) {
  const society = list.filter((p) => (p.team ?? "society") === "society");
  const dao = list.filter((p) => p.team === "dao");
  const lead = dao.length ? society.find((p) => p.leads === "dao") : undefined;
  return {
    society: lead ? [...society.filter((p) => p !== lead), lead] : society,
    dao,
    lead,
  };
}

/** True once at least one past committee member exists (shows the tab). */
export function hasPastCommittee(list: { current: boolean }[]): boolean {
  return list.some((p) => !p.current);
}
