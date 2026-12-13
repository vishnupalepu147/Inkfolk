// Add this suite with "npm test -- tests/live.mjs" while the app is running.
import { test } from "node:test";
import assert from "node:assert/strict";
process.env.ODDFOLK_TEST_ORIGIN ??= "http://127.0.0.1:3217";
await import("./mcp.test.mjs");
const base = process.env.ODDFOLK_TEST_ORIGIN;
test("Retired Studio paths are gone and seeds open the gallery", async () => {
  for (const path of ["/studio", "/api/avatar?seed=a", "/api/avatars"])
    assert.equal((await fetch(base + path)).status, 404, path);
  const seeded = await fetch(base + "/?seed=Mimi");
  assert.ok(seeded.url.includes("/gallery?name=Mimi"));
});

test("Homepage, style browsing, playground, guide and versioned API", async () => {
  for (const [path, expected] of [
    ["/", "Inkfolk"],
    ["/gallery", "Avatar variations"],
    ["/styles", "Avatar styles"],
    ["/styles/folk", "Folks"],
    ["/playground?style=ink&seed=Ale", "Ink avatar"],
    ["/docs", "Your first avatar"],
    ["/api/styles", "folk"],
    ["/api/v1/folk/svg?seed=Aya", "<svg"],
  ]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    assert.ok((await response.text()).includes(expected), path);
  }
  const pack = await fetch(base + "/oddfolk-avatars-1.0.0.tgz");
  assert.equal(pack.status, 200);
  assert.ok((await pack.arrayBuffer()).byteLength > 8000);
});

test("The gallery preview downloads the displayed design as SVG and PNG", async () => {
  const { createAvatar } = await import("../lib/generate.ts");
  const { raster } = await import("../server/images.ts");
  const design = { style: "folk", seed: "Rumi", shape: "square" };
  for (const ext of ["svg", "png"]) {
    const res = await fetch(
      base + "/api/v1/folk/" + ext + "?seed=Rumi&shape=square&download=1",
    );
    assert.equal(res.status, 200);
    assert.equal(
      res.headers.get("content-disposition"),
      'attachment; filename="inkfolk-folk.' + ext + '"',
    );
    if (ext === "svg") assert.equal(await res.text(), createAvatar(design));
    else
      assert.deepEqual(
        Buffer.from(await res.arrayBuffer()),
        Buffer.from(raster(design)),
      );
  }
});
