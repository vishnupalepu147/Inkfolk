"use client";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";

const REPO = "mdanassaif/Inkfolk";
let cached: Promise<number | null> | undefined;
const load = () =>
  (cached ??= fetch("/api/stars")
    .then((r) => r.json())
    .then((d: { stars: number | null }) => d.stars)
    .catch(() => null));

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"
      />
    </svg>
  );
}

export function format(n: number) {
  return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k" : String(n);
}

export default function Stars({ compact = false }: { compact?: boolean }) {
  const [stars, setStars] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    load().then((n) => live && setStars(n));
    return () => {
      live = false;
    };
  }, []);
  return (
    <a
      className={"stars" + (compact ? " compact" : "")}
      href={"https://github.com/" + REPO}
      target="_blank"
      rel="noreferrer"
      aria-label={
        "Star Inkfolk on GitHub" + (stars !== null ? `, ${stars} stars` : "")
      }
    >
      <GitHubMark />
      {!compact && <span>Star</span>}
      <b className={stars === null ? "loading" : ""}>
        <Star size={12} fill="currentColor" />
        {stars === null ? "–" : format(stars)}
      </b>
    </a>
  );
}
