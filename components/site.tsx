"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  Search,
  Moon,
  Sun,
  ArrowRight,
  Check,
  Copy,
  Dices,
  Menu,
  X,
  BookOpen,
  Download,
} from "lucide-react";
import { Modal } from "./ui";
import { Connect } from "./integrations";
import Stars from "./stars";
import {
  avatarPath,
  createAvatar,
  styles,
  playPath,
  type Settings,
} from "@/lib/generate";

import { examples } from "@/lib/gallery";
export { examples };
const links = [
  ["Gallery", "/gallery"],
  ["Showcase", "/showcase"],
  ["Playground", "/playground"],
  ["Styles", "/styles"],
  ["Docs", "/docs"],
];
export function useOrigin() {
  const [origin, set] = useState("");
  useEffect(() => {
    const frame = requestAnimationFrame(() => set(location.origin));
    return () => cancelAnimationFrame(frame);
  }, []);
  return origin;
}
export function Graphic({
  options,
  alt = "",
  lazy = false,
}: {
  options: Settings;
  alt?: string;
  lazy?: boolean;
}) {
  const src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(createAvatar(options));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      draggable="false"
      width="160"
      height="160"
      loading={lazy ? "lazy" : "eager"}
    />
  );
}
export function Seed({
  value,
  set,
}: {
  value: string;
  set: (value: string) => void;
}) {
  function roll() {
    const choices = examples.filter((name) => name !== value);
    set(choices[Math.floor(Math.random() * choices.length)]);
  }
  return (
    <div className="seedline">
      <label>
        Seed
        <input
          type="text"
          placeholder="Enter a name or ID"
          spellCheck={false}
          autoComplete="off"
          maxLength={128}
          value={value}
          onChange={(e) => set(e.target.value)}
          onBlur={() => {
            if (!value.trim()) set("Nora");
          }}
        />
      </label>
      <button
        type="button"
        onClick={roll}
        aria-label="Random seed"
        title="Random seed"
      >
        <Dices />
      </button>
    </div>
  );
}
export function CopyButton({
  value,
  label = "",
}: {
  value: string;
  label?: string;
}) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("Copied");
    } catch {
      setStatus("Copy failed");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 1700);
  }
  return (
    <button
      className={label ? "act secondary" : "icon-copy"}
      onClick={copy}
      aria-label={status || label || "Copy code"}
      title={status || label || "Copy code"}
    >
      {status === "Copied" ? <Check /> : <Copy />}
      {(label || status) && <span>{status || label}</span>}
    </button>
  );
}
export function Site({
  children,
  settings,
  gallery,
  bare,
}: {
  children: ReactNode;
  settings?: Settings;
  gallery?: boolean;
  bare?: boolean;
}) {
  const current = usePathname();
  const origin = useOrigin();
  const [modal, setModal] = useState("");
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(false);
  const [toast, setToast] = useState("");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        setDark(localStorage.getItem("odd-theme") === "dark");
      } catch {}
    });
    const shortcut = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setModal("search");
        setQuery("");
      }
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("keydown", shortcut);
      cancelAnimationFrame(frame);
    };
  }, []);
  function theme() {
    setDark(!dark);
    try {
      localStorage.setItem("odd-theme", dark ? "light" : "dark");
    } catch {}
  }
  async function copy(value: string, note = "Copied") {
    try {
      await navigator.clipboard.writeText(value);
      setToast(note);
    } catch {
      setToast("Allow clipboard access to copy.");
    }
    setTimeout(() => setToast(""), 2000);
  }
  const choices = styles.filter((s) =>
    (s.name + " " + s.id + " " + s.category)
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  return (
    <div
      className={
        "site" +
        (dark ? " night" : "") +
        (gallery ? " wall-site" : "") +
        (bare ? " bare-site" : "")
      }
    >
      {!bare && (
        <header>
          <div className="wide mast">
            <Link href="/" className="brand" aria-label="Inkfolk home">
              <span />
              Inkfolk
            </Link>
            <nav
              className={menu ? "opened" : ""}
              id="navigation"
              aria-label="Main"
            >
              {links.map(([name, url]) => (
                <Link
                  onClick={() => setMenu(false)}
                  key={name}
                  href={
                    gallery && settings && url === "/playground"
                      ? playPath(settings)
                      : url
                  }
                  aria-current={
                    current === url
                      ? "page"
                      : current.startsWith(url + "/")
                        ? "location"
                        : undefined
                  }
                >
                  {name}
                </Link>
              ))}
            </nav>
            <div className="mast-actions">
              <Stars compact />
              <button
                onClick={theme}
                aria-label={dark ? "Light theme" : "Dark theme"}
                className="theme"
              >
                {dark ? <Sun /> : <Moon />}
              </button>
              <button
                className="hamburger"
                aria-label="Navigation"
                aria-controls="navigation"
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </header>
      )}
      <main>{children}</main>
      {!bare && (
        <footer>
          <div className="wide">
            <Link className="brand" href="/">
              <span />
              Inkfolk
            </Link>
            <a href="/license.txt">MIT license</a>
            <Link href="/styles">Styles</Link>
            <Link href="/docs">Developer docs</Link>
            <button onClick={() => setModal("connect")}>MCP server</button>
          </div>
        </footer>
      )}
      {modal && (
        <Modal
          title={modal === "connect" ? "Connect MCP" : "Search"}
          close={() => setModal("")}
          variant="site-modal"
        >
          {modal === "connect" ? (
            <Connect
              origin={origin}
              design={settings ?? { style: "folk", seed: "Nora" }}
              copy={copy}
            />
          ) : (
            <>
              <h2>Search Inkfolk</h2>
              <label className="searchbox">
                <Search size={19} />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Find styles, pages and guides"
                  aria-label="Search"
                />
              </label>
              <div className="matches">
                {[
                  ...links,
                  ["HTTP API", "/docs#api"],
                  ["JavaScript library", "/docs#javascript"],
                  ["MCP server", "/docs#mcp"],
                ]
                  .filter(([name]) =>
                    name.toLowerCase().includes(query.toLowerCase()),
                  )
                  .map(([name, url]) => (
                    <Link key={url} onClick={() => setModal("")} href={url}>
                      <BookOpen size={18} />
                      {name}
                      <ArrowRight />
                    </Link>
                  ))}
                {choices.map((s) => (
                  <Link
                    key={s.id}
                    onClick={() => setModal("")}
                    href={playPath({
                      style: s.id,
                      seed: settings?.seed ?? "Nora",
                    })}
                  >
                    <Graphic
                      options={{ style: s.id, seed: "Nora", motion: false }}
                    />
                    {s.name}
                    <ArrowRight />
                  </Link>
                ))}
                <p>No matches. Try “Ink” or “API”.</p>
              </div>
            </>
          )}
          {toast && (
            <div role="status" className="toast">
              {toast}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

const snippets = ["HTTP API", "HTML", "JavaScript", "MCP"] as const;
export function Snippets({
  options,
  format = "svg",
}: {
  options: Settings;
  format?: "png" | "svg";
}) {
  const [tab, setTab] = useState<(typeof snippets)[number]>("HTTP API");
  const origin = useOrigin();
  const url = origin + avatarPath(options, format);
  const data = JSON.stringify(options, null, 2);
  const source = {
    "HTTP API": url,
    HTML: `<img src="${url.replaceAll("&", "&amp;")}"\n  alt="Avatar" width="64" height="64" />`,
    JavaScript:
      format === "png"
        ? `const image = await fetch(${JSON.stringify(url)});\nconst png = await image.blob();`
        : `import { createAvatar } from "@oddfolk/avatars";\n\nconst svg = createAvatar(${data});`,
    MCP: JSON.stringify(
      { name: "generate_avatar", arguments: { ...options, format } },
      null,
      2,
    ),
  }[tab];
  return (
    <div className="samples">
      <div>
        {snippets.map((item) => (
          <button
            key={item}
            aria-pressed={tab === item}
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
        <CopyButton value={source} />
      </div>
      <pre>
        <code>{source}</code>
      </pre>
      {tab === "JavaScript" && format === "svg" && (
        <Link href="/docs#javascript">
          Install the local package <Download size={15} />
        </Link>
      )}
    </div>
  );
}
