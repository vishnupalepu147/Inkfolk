"use client";
import {
  memo,
  useState,
  useEffect,
  useMemo,
  useDeferredValue,
  useRef,
} from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  Grid3X3,
  Shuffle,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  avatarPath,
  createAvatar,
  getStyle,
  playPath,
  styleIds,
  type Settings,
} from "@/lib/generate";
import { tiles } from "@/lib/gallery";
import { Graphic, Site, CopyButton, useOrigin } from "./site";
import { Modal } from "./ui";

const TileImage = memo(function TileImage({
  options,
  lazy,
}: {
  options: Settings;
  lazy: boolean;
}) {
  return (
    <Graphic options={{ ...options, motion: false, size: 144 }} lazy={lazy} />
  );
});
const filters = ["all", ...styleIds];
export default function Welcome({
  initialName = "",
}: {
  initialName?: string;
}) {
  const origin = useOrigin();
  const [active, setActive] = useState("folk");
  const [amount, amountTo] = useState(130);
  const [roll, rollTo] = useState(0);
  const [name, setName] = useState(initialName);
  const seed = useDeferredValue(name.trim());
  const [choice, choose] = useState<number | null>(null);
  const [compact, resize] = useState(true);
  const strip = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState([false, true]);
  const items = useMemo(
    () => tiles(active, seed, roll, amount),
    [active, seed, roll, amount],
  );
  const current = choice === null ? undefined : items[choice];
  const measure = () => {
    const el = strip.current;
    if (el)
      setEnds([
        el.scrollLeft > 2,
        el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
      ]);
  };
  useEffect(() => {
    const watcher = new ResizeObserver(measure);
    watcher.observe(strip.current!);
    return () => watcher.disconnect();
  }, []);
  useEffect(() => {
    if (choice === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") choose((choice + 1) % items.length);
      if (e.key === "ArrowLeft")
        choose((choice + items.length - 1) % items.length);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [choice, items.length]);
  const explore = () => window.scrollTo(0, 0);
  function changeStyle(id: string) {
    setActive(id);
    amountTo(130);
    explore();
  }
  function shuffle() {
    rollTo(Math.floor(Math.random() * 1000000000));
    setName("");
    explore();
  }
  const seedField = (
    <div className="wall-search">
      <Search size={17} />
      <input
        placeholder="Type your name…"
        value={name}
        maxLength={120}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) choose(0);
        }}
        aria-label="Type your name"
      />
      {name && (
        <button aria-label="Clear name" onClick={() => setName("")}>
          <X />
        </button>
      )}
    </div>
  );
  return (
    <Site settings={items[0]} gallery>
      <div className="filterbar">
        <h1 className="gallery-title">Gallery</h1>
        <div
          className={
            "strip-holder" +
            (ends[0] ? " left-shadow" : "") +
            (ends[1] ? " right-shadow" : "")
          }
        >
          {ends[0] && (
            <button
              className="slide left"
              aria-label="Previous styles"
              onClick={() =>
                strip.current?.scrollBy({ left: -380, behavior: "smooth" })
              }
            >
              <ChevronLeft />
            </button>
          )}
          <div className="filter-strip" ref={strip} onScroll={measure}>
            {filters.map((id) => (
              <button
                key={id}
                aria-pressed={active === id}
                onClick={(e) => {
                  changeStyle(id);
                  e.currentTarget.scrollIntoView({
                    block: "nearest",
                    inline: "center",
                    behavior: "smooth",
                  });
                }}
              >
                {id === "all" ? "All" : getStyle(id).name}
              </button>
            ))}
          </div>
          {ends[1] && (
            <button
              className="slide right-slide"
              aria-label="More styles"
              onClick={() =>
                strip.current?.scrollBy({ left: 380, behavior: "smooth" })
              }
            >
              <ChevronRight />
            </button>
          )}
        </div>
        {seedField}
        <div className="gallery-actions">
          <button
            title="Shuffle avatars"
            aria-label="Shuffle avatars"
            onClick={shuffle}
          >
            <Shuffle />
            <span>Shuffle</span>
          </button>
          <button
            title={compact ? "Larger avatars" : "Smaller avatars"}
            aria-label="Change grid size"
            onClick={() => resize(!compact)}
          >
            {compact ? <Grid2X2 /> : <Grid3X3 />}
          </button>
        </div>
      </div>
      <div
        className={"wall" + (compact ? "" : " roomy")}
        aria-label="Avatar variations"
      >
        {items.map((options, i) => (
          <button
            className="tile"
            key={i}
            title={getStyle(options.style).name + " · " + options.seed}
            aria-label={
              "Preview " + getStyle(options.style).name + " for " + options.seed
            }
            onClick={() => choose(i)}
          >
            <TileImage options={options} lazy={i >= 60} />
            <span>
              <ArrowUpRight size={17} />
            </span>
          </button>
        ))}
      </div>
      {
        <div className="load-more">
          <button
            className="act secondary"
            onClick={() => amountTo(amount + 104)}
          >
            Show more avatars
          </button>
        </div>
      }
      {current && choice !== null && (
        <Modal
          title="Avatar preview"
          variant="site-modal wall-preview"
          close={() => choose(null)}
        >
          <h2>{getStyle(current.style).name}</h2>
          <div className="lightbox">
            <button
              aria-label="Previous avatar"
              onClick={() => choose((choice + items.length - 1) % items.length)}
            >
              <ChevronLeft />
            </button>
            <Graphic options={current} alt={current.seed + " avatar"} />
            <button
              aria-label="Next avatar"
              onClick={() => choose((choice + 1) % items.length)}
            >
              <ChevronRight />
            </button>
          </div>
          <p>{current.seed}</p>
          <div className="light-actions">
            <CopyButton value={createAvatar(current)} label="Copy SVG" />
            <CopyButton value={origin + avatarPath(current)} label="Copy URL" />
            <a
              className="act secondary"
              download
              href={avatarPath(current) + "&download=1"}
            >
              <ArrowDownToLine size={17} />
              SVG
            </a>
            <a
              className="act secondary"
              download
              href={avatarPath(current, "png") + "&download=1"}
            >
              <ArrowDownToLine size={17} />
              PNG
            </a>
            <Link className="act primary" href={playPath(current)}>
              Open playground <ArrowUpRight size={17} />
            </Link>
          </div>
        </Modal>
      )}
    </Site>
  );
}
