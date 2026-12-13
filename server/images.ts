import { Resvg } from "@resvg/resvg-js";
import { createHash } from "node:crypto";
import {
  avatarPath,
  createAvatar,
  getStyle,
  parseSettings,
  playPath,
  type Settings,
} from "../lib/generate.ts";

export function raster(settings: Settings) {
  const svg = createAvatar({ ...settings, motion: false });
  return new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();
}

export function serveImage(request: Request, style: string, format: string) {
  const q = new URL(request.url).searchParams;
  const common = {
    "Access-Control-Allow-Origin": "*",
    "X-Content-Type-Options": "nosniff",
  };
  try {
    const d = parseSettings(style, q);
    if (format === "json")
      return Response.json(
        {
          settings: d,
          style: getStyle(style),
          svg: avatarPath(d),
          png: avatarPath(d, "png"),
          playground: playPath(d),
        },
        { headers: common },
      );
    if (format !== "svg" && format !== "png")
      throw new Error("Use svg, png or json.");
    const body =
      format === "svg" ? createAvatar(d) : Uint8Array.from(raster(d));
    const etag =
      '"' + createHash("sha256").update(body).digest("base64url") + '"';
    const headers = new Headers({
      ...common,
      ETag: etag,
      // v1 faces never change, so the CDN can keep each one for a year
      // and browsers for a week. Repeat requests never reach the server.
      "Cache-Control": "public, max-age=604800, s-maxage=31536000, immutable",
      "Content-Type":
        format === "svg" ? "image/svg+xml; charset=utf-8" : "image/png",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    });
    if (q.get("download") === "1")
      headers.set(
        "Content-Disposition",
        `attachment; filename="inkfolk-${style}.${format}"`,
      );
    return new Response(
      request.headers.get("if-none-match") === etag ? null : body,
      {
        headers,
        status: request.headers.get("if-none-match") === etag ? 304 : 200,
      },
    );
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { headers: common, status: 400 },
    );
  }
}
