import { createAvatar } from "../lib/generate.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { POST } from "../app/api/mcp/route.ts";

const url = new URL(
  "/api/mcp",
  process.env.ODDFOLK_TEST_ORIGIN ?? "http://localhost",
);
const request = async (input, init) => {
  const req = new Request(input, init);
  return req.method === "POST"
    ? POST(req)
    : new Response(null, { status: 405 });
};
for (const mode of ["stdio", "http"]) {
  test(
    mode +
      " MCP client discovers the tools, generates assets, rejects bad inputs",
    async () => {
      const transport =
        mode === "stdio"
          ? new StdioClientTransport({
              command: process.execPath,
              args: ["server/mcp.mjs"],
            })
          : new StreamableHTTPClientTransport(
              url,
              process.env.ODDFOLK_TEST_ORIGIN ? {} : { fetch: request },
            );
      const client = new Client({ name: "oddfolk-test", version: "1.0.0" });
      try {
        await client.connect(transport);
        const { tools } = await client.listTools();
        assert.deepEqual(tools.map((t) => t.name).sort(), [
          "build_avatar_url",
          "generate_avatar",
          "generate_avatar_set",
          "get_style_options",
          "list_styles",
        ]);
        const call = (name, args) => client.callTool({ name, arguments: args });

        const list = await call("list_styles", {});
        assert.equal(list.structuredContent.styles.length, 2);
        const robot = await call("get_style_options", { style: "ink" });
        assert.ok(robot.structuredContent.options.glasses.includes("round"));
        const input = {
          style: "ink",
          seed: "Ari",
          traits: { glasses: "round" },
        };
        const link = await call("build_avatar_url", input);
        assert.match(
          link.structuredContent.image,
          /api\/v1\/ink\/svg\?seed=Ari&glasses=round/,
        );
        const made = await call("generate_avatar", input);
        assert.equal(made.content[1].text, createAvatar(input));
        const pins = await call("generate_avatar_set", {
          style: "ink",
          seeds: ["Ari", "Sam"],
          traits: input.traits,
        });
        assert.equal(JSON.parse(pins.content[0].text).svg, createAvatar(input));
        const design = {
          style: "folk",
          seed: "Puddle",
          background: "#FFFFFF",
          size: 256,
        };
        const svg = await call("generate_avatar", design);
        assert.equal(svg.content[1].text, createAvatar(design));
        const png = await call("generate_avatar", { ...design, format: "png" });
        assert.equal(png.content[1].mimeType, "image/png");
        assert.equal(
          Buffer.from(png.content[1].data, "base64").readUInt32BE(16),
          256,
        );
        const team = await call("generate_avatar_set", {
          style: "ink",
          seeds: ["ada", "lin", "ada"],
        });
        assert.equal(team.content.length, 3);
        assert.deepEqual(team.content[0], team.content[2]);
        for (const invalid of [
          { style: "folk", seed: "a", size: 3000 },
          { style: "robots", seed: "a" },
          { style: "folk", seed: "a", background: "red;" },
        ]) {
          assert.equal((await call("generate_avatar", invalid)).isError, true);
        }
      } finally {
        await client.close();
      }
    },
  );
}
test("Browser connection check lists only available tools and blocks foreign origins", async () => {
  const init = {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "tools/list",
      id: 1,
      params: {},
    }),
  };
  const response = await POST(new Request(url, init));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).result.tools.length, 5);
  init.headers.origin = "https://example.org";
  assert.equal((await POST(new Request(url, init))).status, 403);
});
