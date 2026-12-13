"use client";
import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Graphic } from "./site";
import Stars from "./stars";
import { examples } from "@/lib/gallery";
import { faceCount } from "@/lib/illustrations";
import { playPath, type Settings } from "@/lib/generate";

const COLUMNS = 14;
const ROWS = 14;
const columns: Settings[][] = Array.from({ length: COLUMNS }, (_, c) =>
  Array.from({ length: ROWS }, (_, r) => ({
    style: (c + r) % 2 ? "ink" : "folk",
    seed: examples[(c * ROWS + r) % examples.length] + " " + c,
    shape: "square",
    motion: false,
  })),
);
const links = [
  ["Gallery", "/gallery"],
  ["Showcase", "/showcase"],
  ["Playground", "/playground"],
  ["Styles", "/styles"],
  ["Docs", "/docs"],
];

const Wall = memo(function Wall() {
  const wall = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = wall.current!;
    const cols = Array.from(element.children) as HTMLElement[];
    const fine = matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    let frame = 0;
    let x = 0;
    let y = 0;

    // Read the wall once, then let CSS ease each column towards its target.
    function update() {
      frame = 0;
      const bounds = element.getBoundingClientRect();
      const position = ((x - bounds.left) / bounds.width) * COLUMNS - 0.5;
      const offset = (0.5 - (y - bounds.top) / bounds.height) * 54;
      cols.forEach((col, index) => {
        const distance = (position - index) / 2.7;
        const weight = 0.25 + 0.75 * Math.exp(-distance * distance);
        col.style.translate = `0 ${(weight * offset).toFixed(2)}px`;
      });
    }
    function move(event: PointerEvent) {
      if (!fine.matches || event.pointerType === "touch") return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      for (const col of cols) col.style.removeProperty("translate");
    }
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    fine.addEventListener("change", reset);
    return () => {
      reset();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      fine.removeEventListener("change", reset);
    };
  }, []);
  return (
    <div className="hero-wall" aria-hidden="true" ref={wall}>
      {columns.map((column, c) => (
        <div
          key={c}
          className="hero-col"
          style={{ "--column": c } as CSSProperties}
        >
          {column.map((options) => (
            <div className="hero-tile" key={options.seed}>
              <Graphic options={options} lazy />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
});

const TOTAL = faceCount();
function Count() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => setValue(TOTAL));
      return () => cancelAnimationFrame(frame);
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 1800);
      setValue(Math.round(TOTAL * (1 - Math.pow(2, -10 * t))));
      if (t < 1) frame = requestAnimationFrame(step);
      else setValue(TOTAL);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <b className="hero-count" aria-label={TOTAL.toLocaleString("en-US")}>
      {value.toLocaleString("en-US")}
    </b>
  );
}

export default function Hero({
  name,
  setName,
  onGo,
}: {
  name: string;
  setName: (value: string) => void;
  onGo: () => void;
}) {
  const seed = name.trim();
  return (
    <section className={"hero" + (seed ? " typing" : "")}>
      <Wall />
      <div className="hero-veil" />
      <div className="hero-center">
        <span className="hero-logo" />
        <h1>Inkfolk</h1>
        <p>
          <Count /> estimated trait combinations.{" "}
          <span>Free avatars for your apps.</span>
        </p>
        <form
          className="hero-search"
          onSubmit={(e) => {
            e.preventDefault();
            onGo();
          }}
        >
          <Search size={19} />
          <input
            placeholder="Type your name…"
            value={name}
            maxLength={120}
            onChange={(e) => setName(e.target.value)}
            aria-label="Type your name"
          />
          <button>
            <span className="hero-long">See my avatar</span>
            <span className="hero-short">Go</span>
          </button>
        </form>
        <div className="hero-foot">
          <nav
            className="hero-links"
            aria-label="Explore Inkfolk"
            inert={!!seed}
          >
            {links.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="hero-stars" inert={!!seed}>
            <Stars />
          </div>
          <div className="hero-reveal" aria-live="polite">
            {seed &&
              (["folk", "ink"] as const).map((style, i) => (
                <Link
                  key={style}
                  className="hero-card"
                  style={{ animationDelay: i * 70 + "ms" }}
                  href={playPath({ style, seed })}
                  aria-label={`Open the ${style === "folk" ? "Folks" : "Ink"} avatar for ${seed} in Playground`}
                >
                  <span className="hero-card-face">
                    <Graphic
                      options={{ style, seed, shape: "square", motion: false }}
                    />
                  </span>
                  <small>
                    {style === "folk" ? "Folks" : "Ink"}{" "}
                    <ArrowRight size={13} />
                  </small>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}
