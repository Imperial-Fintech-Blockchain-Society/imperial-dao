// Public links verified against https://linktr.ee/blockchain_ic.
export const links = {
  membership:
    "https://www-s.imperialcollegeunion.org/shop/product/2179-blockchain-membership-26-27",
  whatsapp: "https://chat.whatsapp.com/DzjUl923jBVJW586ULhzBs",
  instagram: "https://www.instagram.com/imperialfintech_",
  linkedin: "https://www.linkedin.com/company/imperial-blockchain/",
  x: "https://x.com/iclblockchain",
  youtube: "https://www.youtube.com/@ImperialBlockchainFintech",
  linktree: "https://linktr.ee/blockchain_ic",
  github: "https://github.com/Imperial-Fintech-Blockchain-Society",
  consensus: "https://ifbsconsensus.com",
  consensusFund: "https://www.ifbsconsensus.com/fund",
};
export type CommitteeMember = {
  name: string;
  role: string;
  year: string;
  current: boolean;
  linkedin?: string;
};
export type ResearchItem = {
  title: string;
  type: "Article" | "Investment pitch" | "Slides";
  topic: string;
  date: string;
  author: string;
  url: string;
  description: string;
};
export type SocietyEvent = {
  title: string;
  date: string;
  endDate?: string;
  time: string;
  location: string;
  description?: string;
  type: "Trading" | "Engineering" | "Community";
  url?: string;
};
// Committee and events supplied by the society. Add approved research when available.
export const committee: CommitteeMember[] = [
  {
    name: "Eren Geridonmez",
    role: "Co-president",
    year: "2026–27",
    current: true,
  },
  { name: "May Yu", role: "Co-president", year: "2026–27", current: true },
  { name: "Yin Chun", role: "Treasurer", year: "2026–27", current: true },
  {
    name: "Zak Nowshadi",
    role: "Head of ImperialDAO",
    year: "2026–27",
    current: true,
  },
  { name: "Qi Z.", role: "Head of Marketing", year: "2026–27", current: true },
  {
    name: "Kieran Kwa",
    role: "Head of Outreach",
    year: "2026–27",
    current: true,
  },
];
export const research: ResearchItem[] = [];
// Event dates use YYYY-MM-DD and are interpreted as Europe/London calendar dates.
export const events: SocietyEvent[] = [
  {
    title: "Frontiers in AI — Microsoft AI talk",
    date: "2026-10-16",
    time: "To be announced",
    location: "To be announced",
    type: "Community",
  },
  {
    title: "Intro to ImperialDAO",
    description:
      "An introduction led by members of the Imperial blockchain team.",
    date: "2026-10-21",
    time: "To be announced",
    location: "To be announced",
    type: "Community",
  },
  {
    title: "Hackathon workshop week — Google DeepMind & partners",
    description:
      "A week of sessions from Google DeepMind and partner companies.",
    date: "2026-10-26",
    endDate: "2026-10-30",
    time: "To be announced",
    location: "To be announced",
    type: "Engineering",
  },
  {
    title: "Hackathon — Google DeepMind & partners",
    date: "2026-10-31",
    time: "To be announced",
    location: "To be announced",
    type: "Engineering",
  },
];

// The navy statement band on the homepage. Empty hides it; add a short line
// (at most 40 characters) once the society has confirmed one.
export const statement = "";

export type Partner = { name: string; logo: string; url: string };
// Logos live in public/partners/. Add entries here once partners are confirmed.
export const partners: Partner[] = [];
export function isValidPartner(p: Partner): boolean {
  return (
    p.name.trim().length > 0 &&
    p.url.startsWith("https://") &&
    /^\/partners\/.+\.(svg|png|webp)$/.test(p.logo)
  );
}

export type EventPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** CSS object-position, to keep readable third-party slides out of frame. */
  position?: string;
  /** CSS aspect-ratio for the gallery slot, e.g. "3 / 1". */
  aspect?: string;
};
// Real society photos in public/images/events/. Index 0 is the wide lead.
// No captions by design. Each frame is cropped (position / aspect) so that
// projected third-party branding, claims and Instagram carousel dots stay out
// of shot. The launch-panel photo (agent-hack-launch-panel.webp) cannot be
// cropped clean without losing its point (people in front of the slide), so it
// is not listed.
export const eventPhotos: EventPhoto[] = [
  {
    src: "/images/events/agent-hack-group.jpg",
    alt: "A large group of students posing in a lecture room, with stacks of pizza boxes in front.",
    width: 2000,
    height: 1333,
    // Bottom half only: the projected slides sit in the top half.
    position: "50% 100%",
    aspect: "3 / 1",
  },
  {
    src: "/images/events/agent-hack-lecture-theatre.jpg",
    alt: "A full modern lecture theatre with blue seats, students working on laptops.",
    width: 2000,
    height: 1125,
    // Left side: the screen on the far right is out of frame.
    position: "0% 50%",
  },
  {
    src: "/images/events/hack-session-workspace.webp",
    alt: "Students coding on laptops at wooden tables in a workspace decorated with garlands.",
    width: 782,
    height: 844,
    // Upper part: the carousel dots at the bottom edge are out of frame.
    position: "50% 30%",
  },
  {
    src: "/images/events/talk-remote-speaker.jpg",
    alt: "Students watching a remote speaker on two screens in a wood-panelled lecture theatre.",
    width: 1178,
    height: 663,
  },
];
// Homepage join-section photo: the lecture theatre, not the branded group shot.
export const joinPhoto: EventPhoto = eventPhotos[1];

/** True once at least one past committee member exists (shows the tab). */
export function hasPastCommittee(list: { current: boolean }[]): boolean {
  return list.some((p) => !p.current);
}
