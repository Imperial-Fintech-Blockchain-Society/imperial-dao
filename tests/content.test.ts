import { test } from "node:test";
import assert from "node:assert/strict";
import { isValidPartner, partners, statement } from "../lib/content.ts";

const valid = {
  name: "Acme",
  logo: "/partners/acme.svg",
  url: "https://acme.example",
};
test("isValidPartner accepts a well-formed partner", () => {
  assert.equal(isValidPartner(valid), true);
  assert.equal(isValidPartner({ ...valid, logo: "/partners/a.png" }), true);
  assert.equal(isValidPartner({ ...valid, logo: "/partners/a.webp" }), true);
});
test("isValidPartner rejects malformed partners", () => {
  assert.equal(isValidPartner({ ...valid, name: "   " }), false);
  assert.equal(isValidPartner({ ...valid, url: "http://acme.example" }), false);
  assert.equal(isValidPartner({ ...valid, logo: "/logos/acme.svg" }), false);
  assert.equal(isValidPartner({ ...valid, logo: "/partners/acme.jpg" }), false);
  assert.equal(isValidPartner({ ...valid, logo: "/partners/.svg" }), false);
});
test("partners are well formed", () => {
  assert.ok(partners.every(isValidPartner));
});
test("statement is empty (band hidden) or a short single line", () => {
  assert.ok(statement.length <= 40 && !statement.includes("\n"));
});

import { existsSync } from "node:fs";
import { eventPhotos, joinPhoto } from "../lib/content.ts";
test("event photos have alt text, live under /images/events/ and exist", () => {
  assert.ok(eventPhotos.length >= 4);
  for (const p of eventPhotos) {
    assert.ok(p.alt.trim().length > 0, `${p.src} needs alt text`);
    assert.ok(p.src.startsWith("/images/events/"), `${p.src} path`);
    assert.ok(existsSync(new URL(`../public${p.src}`, import.meta.url)), `${p.src} missing on disk`);
    assert.ok(p.width > 0 && p.height > 0);
  }
});

import { committee, hasPastCommittee } from "../lib/committee.ts";
test("hasPastCommittee is true only when a past member exists", () => {
  const m = { name: "A", role: "R", year: "2025–26" };
  assert.equal(hasPastCommittee([{ ...m, current: true }]), false);
  assert.equal(hasPastCommittee([]), false);
  assert.equal(hasPastCommittee([{ ...m, current: true }, { ...m, current: false }]), true);
});
test("the real committee has no past members yet, so the tab stays hidden", () => {
  assert.equal(hasPastCommittee(committee), committee.some((p) => !p.current));
});
test("the homepage join photo is the lecture theatre", () => {
  assert.ok(joinPhoto.src.includes("lecture-theatre"));
});
test("the launch-panel photo (readable slide, carousel dots) is not shown", () => {
  assert.ok(!eventPhotos.some((p) => p.src.includes("launch-panel")));
});

import { splitCommittee } from "../lib/committee.ts";
test("splitCommittee puts the DAO lead last and separates the DAO committee", () => {
  const base = { role: "R", year: "2026–27", current: true };
  const list = [
    { ...base, name: "A" },
    { ...base, name: "Lead", leads: "dao" as const },
    { ...base, name: "B" },
    { ...base, name: "D1", team: "dao" as const },
  ];
  const { society, dao, lead } = splitCommittee(list);
  assert.deepEqual(society.map((p) => p.name), ["A", "B", "Lead"]);
  assert.deepEqual(dao.map((p) => p.name), ["D1"]);
  assert.equal(lead?.name, "Lead");
});
test("splitCommittee keeps the listed order when there is no DAO committee", () => {
  const base = { role: "R", year: "2026–27", current: true };
  const list = [{ ...base, name: "A" }, { ...base, name: "Lead", leads: "dao" as const }, { ...base, name: "B" }];
  const { society, dao, lead } = splitCommittee(list);
  assert.deepEqual(society.map((p) => p.name), ["A", "Lead", "B"]);
  assert.equal(dao.length, 0);
  assert.equal(lead, undefined);
});
test("the real committee has exactly one DAO lead", () => {
  assert.equal(committee.filter((p) => p.leads === "dao" && p.current).length, 1);
});
