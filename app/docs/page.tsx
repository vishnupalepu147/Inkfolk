"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Download } from "lucide-react";
import { StyleSwitch } from "@/components/avatar-controls";
import {
  CopyButton,
  Graphic,
  Seed,
  Site,
  Snippets,
  useOrigin,
} from "@/components/site";
import { avatarPath, playPath } from "@/lib/generate";
import css from "./docs.module.css";

const chapters = [
  ["start", "Quick start"],
  ["api", "HTTP API"],
  ["javascript", "JavaScript"],
  ["mcp", "MCP server"],
  ["credits", "Licenses"],
];
const fields = [
  ["seed", "A name or ID of up to 128 characters. Defaults to Alex."],
  ["size", "16 to 2048 pixels. Defaults to 512."],
  [
    "gender",
    "feminine or masculine. Leave it out for any. Same name and gender, same face.",
  ],
  ["shape", "circle (default), rounded or square"],
  ["background", "A hex color such as %23FFDE8A, or transparent."],
  ["scale", "50 to 150 percent. Defaults to 100."],
  ["rotate", "−180 to 180 degrees. Defaults to 0."],
  ["flip", "Set to true to mirror the portrait."],
  ["motion", "Set to false for a still SVG. PNGs are always still."],
  ["download", "Set to 1 to save the file."],
];
const jsExample = `import { createAvatar } from "@oddfolk/avatars";

const svg = createAvatar({
  style: "folk",
  seed: "Nora",
  traits: { glasses: "round" }
});

const src = "data:image/svg+xml," + encodeURIComponent(svg);`;

function Contents() {
  const [current, setCurrent] = useState("start");
  useEffect(() => {
    const sections = chapters.map(([id]) => document.getElementById(id)!);
    function update() {
      const end =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      const visible = sections.filter(
        (el) => el.getBoundingClientRect().top <= 100,
      );
      setCurrent(end ? "credits" : (visible.at(-1)?.id ?? "start"));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <>
      <aside className={css.index} aria-label="On this page">
        <strong>Documentation</strong>
        {chapters.map(([id, name]) => (
          <a
            href={"#" + id}
            key={id}
            aria-current={id === current ? "location" : undefined}
          >
            {name}
          </a>
        ))}
      </aside>
      <label className={css.jump}>
        Documentation
        <select
          aria-label="Jump to section"
          value={current}
          onChange={(e) => {
            window.location.hash = e.target.value;
          }}
        >
          {chapters.map(([id, name]) => (
            <option value={id} key={id}>
              {name}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </label>
    </>
  );
}
function Code({ value }: { value: string }) {
  return (
    <div className={css.block}>
      <pre>
        <code>{value}</code>
      </pre>
      <CopyButton value={value} />
    </div>
  );
}

export default function Guide() {
  const origin = useOrigin();
  const [name, setName] = useState("Nora");
  const [style, setStyle] = useState("folk");
  const settings = { style, seed: name.trim() || "Nora" };
  const url = origin + avatarPath(settings);
  return (
    <Site settings={settings}>
      <div className={"wide page-body " + css.guide}>
        <Contents />
        <article className={css.article}>
          <section id="start">
            <h1>Your first avatar</h1>
            <p>
              Enter a name or ID and choose a <Link href="/styles">style</Link>.
              The same seed and settings always give you the same avatar.
            </p>
            <div className={css.try}>
              <Graphic options={settings} alt={settings.seed + " avatar"} />
              <Seed value={name} set={setName} />
              <StyleSwitch options={settings} onChange={setStyle} />
            </div>
            <Snippets options={settings} />
            <div className={css.actions}>
              <Link className="act primary" href={playPath(settings)}>
                Open Playground <ArrowUpRight size={16} />
              </Link>
              <a href={url} target="_blank" rel="noreferrer">
                View image <ArrowUpRight size={15} />
              </a>
            </div>
          </section>
          <section id="api">
            <h2>HTTP API</h2>
            <p>
              Send a GET request to{" "}
              <code>
                /api/v1/{"{style}"}/{"{format}"}
              </code>
              . Choose <code>folk</code> or <code>ink</code>, then{" "}
              <code>svg</code> or <code>png</code> for an image, or{" "}
              <code>json</code> for settings and links.
            </p>
            <Code
              value={origin + "/api/v1/ink/png?seed=Kai&size=128&glasses=round"}
            />
            <p>
              Use an opaque ID for public URLs. Local links work while your
              server runs. For public links, replace the local address with your
              deployed domain.
            </p>
            <h3>Query parameters</h3>
            <table>
              <thead>
                <tr>
                  <th scope="col">Option</th>
                  <th scope="col">Accepted values</th>
                </tr>
              </thead>
              <tbody>
                {fields.map(([key, value]) => (
                  <tr key={key}>
                    <th scope="row">{key}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Add traits directly to the URL with <code>&amp;hair=bun</code> or{" "}
              <code>&amp;glasses=round</code>. The{" "}
              <a href="/api/styles">style manifest</a> lists all supported
              values. Invalid options return HTTP 400.
            </p>
          </section>
          <section id="javascript">
            <h2>JavaScript library</h2>
            <p>
              Download the package and install it in your project. It includes
              TypeScript declarations and renders SVGs offline.
            </p>
            <a
              className="act secondary"
              href="/oddfolk-avatars-1.0.0.tgz"
              download
            >
              <Download size={16} /> Download package
            </a>
            <Code value="npm install ./oddfolk-avatars-1.0.0.tgz" />
            <Code value={jsExample} />
            <p>
              Set style options in <code>traits</code>. To display the result in
              React, use <code>{'<img src={src} alt="Profile" />'}</code>.
            </p>
          </section>
          <section id="mcp">
            <h2>MCP server</h2>
            <p>
              Connect your assistant to the running app over Streamable HTTP.
              Open <strong>MCP server</strong> in the footer to test the
              connection or copy client settings.
            </p>
            <Code value={origin + "/api/mcp"} />
            <h3>Codex</h3>
            <Code
              value={"codex mcp add oddfolk --url " + origin + "/api/mcp"}
            />
            <h3>Local stdio</h3>
            <p>
              From the project folder, run the following command. In a client
              configuration, use the absolute script path. Set{" "}
              <code>ODDFOLK_ORIGIN</code> for absolute links.
            </p>
            <Code value="node server/mcp.mjs" />
            <h3>Try a prompt</h3>
            <Code value="Make matching Folks avatars for Ada, Lin and Sam. Give them round glasses and return the SVG files." />
            <p>
              Use <code>list_styles</code> and <code>get_style_options</code> to
              explore styles. Use <code>build_avatar_url</code> for links,{" "}
              <code>generate_avatar</code> for SVG or PNG, and{" "}
              <code>generate_avatar_set</code> for up to 12 SVGs.
            </p>
          </section>
          <section id="credits">
            <h2>Licenses</h2>
            <p>
              Folks and Ink are original Inkfolk artwork under the{" "}
              <a href="/license.txt">MIT license</a>. Keep the license with
              redistributed copies.
            </p>
          </section>
        </article>
      </div>
    </Site>
  );
}
