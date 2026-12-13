import { styles } from "../../../lib/generate.ts";
export function GET() {
  return Response.json(
    { styles, formats: ["svg", "png", "json"], version: "v1" },
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}
