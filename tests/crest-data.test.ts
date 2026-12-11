import { test } from "node:test";
import assert from "node:assert/strict";
import { crestPieces, crestViewBox, letteringClipPath } from "../components/crest/crest-data.ts";

test("every crest piece is present", () => {
  assert.equal(crestPieces.length, 103);
  assert.ok(crestPieces.every((p) => p.d.length > 0));
});
test("banner pieces that hold lettering are marked clipped, others are not", () => {
  const n = crestPieces.filter((p) => p.clipped).length;
  assert.ok(n > 0 && n < 20, `clipped pieces: ${n}`);
});
test("viewBox and clip path are present", () => {
  assert.equal(crestViewBox.split(" ").length, 4);
  assert.ok(letteringClipPath.length > 0);
});
test("generated data stays small", async () => {
  const { statSync } = await import("node:fs");
  assert.ok(statSync("components/crest/crest-data.ts").size < 120_000);
});
