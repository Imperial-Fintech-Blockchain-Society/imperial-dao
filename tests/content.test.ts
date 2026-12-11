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
test("statement is a short single line", () => {
  assert.ok(
    statement.length > 0 && statement.length <= 40 && !statement.includes("\n"),
  );
});
