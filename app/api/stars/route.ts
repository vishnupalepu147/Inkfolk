const REPO = "mdanassaif/Inkfolk";

// Cached for an hour so visitors never hit GitHub's unauthenticated rate limit.
export async function GET() {
  try {
    const res = await fetch("https://api.github.com/repos/" + REPO, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(String(res.status));
    const { stargazers_count } = (await res.json()) as {
      stargazers_count: number;
    };
    return Response.json(
      { stars: stargazers_count },
      { headers: { "Cache-Control": "public, max-age=600" } },
    );
  } catch {
    return Response.json({ stars: null });
  }
}
