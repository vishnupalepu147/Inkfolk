import { test } from "node:test";
import assert from "node:assert/strict";
import { tiles } from "../lib/gallery.ts";
import { styleIds, createAvatar } from "../lib/generate.ts";

test("All shows the entered name in each style before additional variations", () => {
  const all = tiles("all", "Rumi", 4, 130);
  assert.equal(all.length, 130);
  assert.deepEqual(
    all.slice(0, styleIds.length).map((tile) => tile.style),
    styleIds,
  );
  for (const tile of all.slice(0, styleIds.length)) {
    assert.equal(tile.seed, "Rumi");
    assert.match(createAvatar(tile), /^<svg/);
  }
});
test("Folks expands without losing the current gallery and shuffle reorders it", () => {
  const first = tiles("folk", "", 0, 130);
  assert.equal(new Set(first.map((tile) => tile.seed)).size, 130);
  assert.deepEqual(tiles("folk", "", 0, 234).slice(0, 130), first);
  assert.notDeepEqual(first, tiles("folk", "", 1234, 130));
});
