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
// 5. `linkedin` is optional: leave it out and no link is shown. Only add one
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
];

/** True once at least one past committee member exists (shows the tab). */
export function hasPastCommittee(list: { current: boolean }[]): boolean {
  return list.some((p) => !p.current);
}
