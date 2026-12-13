import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createAvatar,
  styles,
  avatarPath,
  parseSettings,
  playPath,
} from "../lib/generate.ts";
import { serveImage } from "../server/images.ts";
import { createAvatar as fromPackage } from "../dist/kit/generate.js";

test("Every style round trips through playground, JS library, SVG, PNG, and metadata", async () => {
  assert.equal(styles.length, 2);
  for (const info of styles) {
    const settings = {
      style: info.id,
      seed: "Kai & Ana",
      scale: 93,
      flip: true,
      rotate: 7,
      size: 96,
      shape: "rounded",
      traits: Object.fromEntries(
        Object.entries(info.options).map(([k, v]) => [k, v[0]]),
      ),
    };
    const req = (f) =>
      new Request("https://example.test" + avatarPath(settings, f));
    const get = (f) => serveImage(req(f), settings.style, f);
    const svg = createAvatar(settings);
    assert.equal(fromPackage(settings), svg);
    assert.notEqual(createAvatar({ ...settings, seed: "Alex" }), svg);
    assert.equal(await get("svg").text(), svg);
    assert.equal(
      createAvatar(
        parseSettings(
          settings.style,
          new URL("https://example.test" + playPath(settings)).searchParams,
        ),
      ),
      svg,
    );
    const png = Buffer.from(await get("png").arrayBuffer());
    assert.equal(png.readUInt32BE(16), 96, info.id);
    assert.ok(png.length > 200);
    assert.equal((await get("json").json()).svg, avatarPath(settings));
    const first = get("svg");
    const check = req("svg");
    check.headers.set("If-None-Match", first.headers.get("ETag"));
    assert.equal(serveImage(check, info.id, "svg").status, 304);
  }
});
test("Style validation and seed escaping", () => {
  for (const bad of [
    { style: "constructor" },
    { style: "ink", traits: { hair: "red" } },
    { traits: { foo: "bar" } },
    { scale: 499 },
    { background: "red" },
    { seed: " " },
    { size: Infinity },
    { rotate: 0.5 },
    { motion: "true" },
  ]) {
    assert.throws(() => createAvatar({ seed: "Nora", style: "folk", ...bad }));
  }
  assert.doesNotMatch(
    createAvatar({ style: "folk", seed: '"><script>alert()</script>' }),
    /script/,
  );
  assert.throws(() =>
    parseSettings("folk", new URLSearchParams("seed=Nora&eyes=none")),
  );
});
