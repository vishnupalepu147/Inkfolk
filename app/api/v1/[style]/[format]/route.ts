import { serveImage } from "../../../../../server/images.ts";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ style: string; format: string }> },
) {
  const { style, format } = await params;
  return serveImage(request, style, format);
}
