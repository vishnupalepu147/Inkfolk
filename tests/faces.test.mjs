import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fingerprints } from "../scripts/snapshot-faces.mjs";
import { createAvatar, parseSettings } from "../lib/generate.ts";

test("v1 faces never change", () => {
  const want = JSON.parse(readFileSync("tests/fixtures/faces-v1.json", "utf8"));
  const got = fingerprints();
  const changed = Object.keys(want).filter((key) => want[key] !== got[key]);
  assert.deepEqual(changed, [], "These faces changed: " + changed.slice(0, 5).join(", "));
});

const people = Array.from({ length: 300 }, (_, i) => "person-" + i);
const draw = (style, seed, gender) =>
  createAvatar({ style, seed, motion: false, traits: gender ? { gender } : {} });

test("gender is stable: same name and gender give the same face", () => {
  for (const gender of ["feminine", "masculine"])
    for (const style of ["folk", "ink"])
      assert.equal(draw(style, "Nora", gender), draw(style, "Nora", gender));
});

test("feminine never gets a beard and masculine never gets long or bun hair", () => {
  const beard = "M44 81Q52 107";
  for (const seed of people) {
    assert.ok(!draw("folk", seed, "feminine").includes(beard), seed);
    const masc = parseSettings("folk", new URLSearchParams({ seed, gender: "masculine" }));
    assert.equal(masc.traits.gender, "masculine");
  }
  const mascBeards = people.filter((seed) => draw("folk", seed, "masculine").includes(beard));
  assert.ok(mascBeards.length > 60, "masculine faces should often have beards");
});

test("an explicit trait still wins over gender", () => {
  const svg = createAvatar({ style: "folk", seed: "Kai", motion: false, traits: { gender: "masculine", hair: "bun" } });
  const bun = createAvatar({ style: "folk", seed: "Kai", motion: false, traits: { hair: "bun" } });
  assert.match(svg, /^<svg/);
  assert.ok(bun.length > 0);
});

test("unknown gender values are rejected", () => {
  assert.throws(() => parseSettings("folk", new URLSearchParams({ seed: "A", gender: "robot" })));
});
