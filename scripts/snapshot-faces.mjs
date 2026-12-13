// Writes tests/fixtures/faces-v1.json: a fingerprint of every sample face.
// v1 faces must never change. Only re-run this on purpose, for a new version.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { createAvatar } from "../lib/generate.ts";

export function fingerprints() {
  const out = {};
  const seeds = Array.from({ length: 200 }, (_, i) => `user-${i}`).concat(
    ["Nora", "Kai", "Amir", "Cleo", "Sam", "Priya", "Leo", "Yuki", "alex@example.com", "Zoë", "李雷"],
  );
  for (const style of ["folk", "ink"])
    for (const seed of seeds) {
      for (const [tag, extra] of [
        ["default", {}],
        ["square-still", { shape: "square", motion: false, size: 128 }],
        ["traits", { traits: { hair: "bun", glasses: "round" } }],
      ]) {
        const svg = createAvatar({ style, seed, ...extra });
        out[`${style}|${tag}|${seed}`] = createHash("sha256").update(svg).digest("hex").slice(0, 16);
      }
    }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync("tests/fixtures/faces-v1.json", JSON.stringify(fingerprints(), null, 0) + "\n");
  console.log("wrote", Object.keys(fingerprints()).length, "fingerprints");
}
