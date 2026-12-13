"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { playPath, styles } from "@/lib/generate";
import { Graphic, Seed, Site, examples } from "@/components/site";
import css from "./styles.module.css";

const features = {
  hair: "hairstyles",
  glasses: "eyewear options",
  mouth: "expressions",
  extra: "extras",
};

export default function Styles() {
  const [name, setName] = useState("Nora");
  const seed = name.trim() || "Nora";
  const index = examples.indexOf(seed);
  const left =
    index < 0
      ? examples[0]
      : examples[(index + examples.length - 1) % examples.length];
  const right =
    index < 0 ? examples[1] : examples[(index + 1) % examples.length];

  return (
    <Site settings={{ seed, style: "folk" }}>
      <div className="wide page-body">
        <div className="page-top">
          <div>
            <h1>Avatar styles</h1>
            <p>Try the same name in color and ink.</p>
          </div>
          <div className={css.seed}>
            <Seed value={name} set={setName} />
          </div>
        </div>
        <div className={css.pair}>
          {styles.map((style) => {
            const options = {
              style: style.id,
              seed,
              shape: "rounded",
            } as const;
            const details =
              "/styles/" + style.id + "?seed=" + encodeURIComponent(seed);
            const side = (other: string) => (
              <button
                type="button"
                onClick={() => setName(other)}
                aria-label={"Compare " + other + " in both styles"}
                title={other}
              >
                <Graphic options={{ ...options, seed: other, motion: false }} />
              </button>
            );
            return (
              <article key={style.id}>
                <div className={css.scene} data-style={style.id}>
                  {side(left)}
                  <Link
                    href={details}
                    aria-label={
                      "Explore " + style.name + " variations for " + seed
                    }
                  >
                    <Graphic
                      options={options}
                      alt={seed + " in " + style.name}
                    />
                  </Link>
                  {side(right)}
                </div>
                <div className={css.info}>
                  <div>
                    <h2>
                      <Link href={details}>
                        {style.name} <ArrowRight size={19} />
                      </Link>
                    </h2>
                    <p>
                      {style.id === "folk"
                        ? "Full-color portraits."
                        : "Black ink on colored paper."}
                    </p>
                  </div>
                  <Link
                    className={"act secondary " + css.edit}
                    href={playPath(options)}
                    aria-label={"Open " + style.name + " in Playground"}
                  >
                    Playground <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
        <div className={css.traits}>
          {Object.entries(features).map(([key, label]) => (
            <span key={key}>
              <strong>{styles[0].options[key].length}</strong> {label}
            </span>
          ))}
          <a href="/license.txt">
            MIT license <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </Site>
  );
}
