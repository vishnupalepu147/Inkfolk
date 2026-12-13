import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { raster } from "./images.ts";
import {
  avatarPath,
  createAvatar,
  styles,
  styleIds,
  getStyle,
  playPath,
  shapes,
  validate,
  validColor,
} from "../lib/generate.ts";

const options = {
  background: z
    .union([z.string().regex(validColor), z.literal("transparent")])
    .optional()
    .describe("A #RRGGBB color, or transparent."),
  shape: z.enum(shapes).optional(),
  motion: z
    .boolean()
    .optional()
    .describe("Animate SVGs unless disabled. PNGs are still."),
  size: z.number().int().min(16).max(2048).default(512),
};
const annotations = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
  idempotentHint: true,
};
const text = (text: string) => ({ type: "text" as const, text });

const styleInput = {
  style: z.enum(styleIds as [string, ...string[]]),
  seed: z.string().trim().min(1).max(128),
  traits: z
    .record(z.string(), z.string())
    .optional()
    .describe("Use get_style_options to see allowed keys and values."),
  background: options.background,
  shape: options.shape,
  motion: options.motion,
  size: options.size,
  flip: z.boolean().optional(),
  rotate: z.number().int().min(-180).max(180).optional(),
  scale: z.number().int().min(50).max(150).optional(),
};
function jsonResult(data: Record<string, unknown>) {
  return { content: [text(JSON.stringify(data))], structuredContent: data };
}
export function makeServer(origin = "") {
  const server = new McpServer({ name: "inkfolk", version: "1.0.0" });

  server.registerTool(
    "list_styles",
    {
      title: "Explore styles",
      description:
        "List available avatar styles with IDs, credits, licenses, motion and preview links.",
      inputSchema: { animated: z.boolean().optional() },
      annotations,
    },
    ({ animated }) =>
      jsonResult({
        styles: styles
          .filter((s) => animated === undefined || s.animated === animated)
          .map((s) => ({
            id: s.id,
            name: s.name,
            category: s.category,
            description: s.description,
            animated: s.animated,
            author: s.author,
            license: s.license,
            preview: origin + avatarPath({ style: s.id, seed: "Nora" }),
          })),
      }),
  );
  server.registerTool(
    "get_style_options",
    {
      title: "Inspect a style",
      description:
        "Discover allowed traits, shape, size and background support for a style.",
      inputSchema: { style: styleInput.style },
      annotations,
    },
    ({ style }) =>
      jsonResult({
        ...getStyle(style),
        shapes,
        size: [16, 2048],
        rotate: [-180, 180],
        scale: [50, 150],
        flip: true,
      }),
  );
  server.registerTool(
    "build_avatar_url",
    {
      title: "Build a URL",
      description:
        "Check a seeded avatar and get URLs for the image, metadata and playground. Paths are relative if no server origin is configured.",
      inputSchema: {
        ...styleInput,
        format: z.enum(["svg", "png", "json"]).default("svg"),
      },
      annotations,
    },
    (args) => {
      const d = validate(args);
      return jsonResult({
        image: origin + avatarPath(d, args.format),
        editor: origin + playPath(d),
        metadata: origin + avatarPath(d, "json"),
      });
    },
  );
  server.registerTool(
    "generate_avatar",
    {
      title: "Generate an avatar",
      description:
        "Create a deterministic, customizable Folks or Ink avatar. Returns standalone SVG markup or a PNG image, plus reusable settings and editor and API paths.",
      inputSchema: {
        ...styleInput,
        format: z.enum(["svg", "png"]).default("svg"),
      },
      annotations,
    },
    (args) => {
      const d = validate({
        ...args,
        motion: args.format === "png" ? false : args.motion,
      });
      const result = {
        ...d,
        format: args.format,
        image: origin + avatarPath(d, args.format),
        editor: origin + playPath(d),
      };
      const asset =
        args.format === "svg"
          ? text(createAvatar(d))
          : {
              type: "image" as const,
              mimeType: "image/png",
              data: raster(d).toString("base64"),
            };
      return {
        content: [text(JSON.stringify(result)), asset],
        structuredContent: result,
      };
    },
  );
  server.registerTool(
    "generate_avatar_set",
    {
      title: "Create a team set",
      description:
        "Generate one standalone SVG per name or ID with shared styling. Returns results in input order.",
      inputSchema: {
        style: styleInput.style,
        traits: styleInput.traits,
        flip: styleInput.flip,
        scale: styleInput.scale,
        rotate: styleInput.rotate,
        seeds: z.array(z.string().trim().min(1).max(128)).min(1).max(12),
        shape: options.shape,
        motion: options.motion,
        background: options.background,
        size: options.size,
      },
      annotations,
    },
    ({ seeds, size, ...style }) => {
      const avatars = seeds.map((seed) => {
        const d = validate({ ...style, seed, size });
        return {
          seed,
          style: d.style,
          image: origin + avatarPath(d),
          svg: createAvatar(d),
        };
      });
      return { content: avatars.map((a) => text(JSON.stringify(a))) };
    },
  );
  return server;
}
