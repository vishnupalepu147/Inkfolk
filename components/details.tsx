"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getStyle, playPath } from "@/lib/generate";
import { Graphic, Site, Snippets, Seed, examples } from "./site";

export default function Details({
  id,
  initial,
}: {
  id: string;
  initial: string;
}) {
  const s = getStyle(id);
  const [name, set] = useState(initial);
  const options = { style: id, seed: name.trim() || "Nora" };
  return (
    <Site settings={options}>
      <div className="wide inner-page gallery">
        <Link href="/styles" className="textlink">
          <ArrowLeft size={17} />
          All styles
        </Link>
        <div className="section-title">
          <h1>{s.name}</h1>
          <Link className="act primary" href={playPath(options)}>
            Open playground <ArrowRight size={18} />
          </Link>
        </div>
        <p>
          {s.description} &nbsp; {s.author} ·{" "}
          <a href="/license.txt">{s.license}</a>
          {s.animated ? " · Animated" : ""}
        </p>
        <div className="variations">
          {examples.slice(0, 16).map((seed) => (
            <button
              key={seed}
              onClick={() => set(seed)}
              aria-pressed={seed === name}
            >
              <Graphic options={{ style: id, seed }} />
              {seed}
            </button>
          ))}
        </div>
        <div className="start-code">
          <div>
            <h2>Try a seed</h2>
            <div className="single-sample">
              <Graphic options={options} />
              <Seed value={name} set={set} />
            </div>
            {Object.keys(s.options).length > 0 && (
              <p>
                Customize {Object.keys(s.options).join(", ")} in the playground.
              </p>
            )}
          </div>
          <Snippets options={options} />
        </div>
      </div>
    </Site>
  );
}
