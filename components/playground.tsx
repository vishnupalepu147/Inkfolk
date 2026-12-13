"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Check,
  ChevronDown,
  CodeXml,
  FlipHorizontal,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
} from "lucide-react";
import {
  avatarPath,
  createAvatar,
  getStyle,
  playPath,
  type Settings,
} from "@/lib/generate";
import { paper } from "@/lib/illustrations";
import { ShapeSwitch, StyleSwitch } from "./avatar-controls";
import {
  CopyButton,
  examples,
  Graphic,
  Seed,
  Site,
  Snippets,
  useOrigin,
} from "./site";
import css from "./playground.module.css";

type Format = "svg" | "png";

function Slider({
  label,
  min,
  max,
  value,
  unit,
  change,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  unit: string;
  change: (v: number) => void;
}) {
  const text = value + unit;
  return (
    <label className={css.slider}>
      {label}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        aria-valuetext={text}
        onChange={(e) => change(Number(e.target.value))}
        style={
          {
            "--fill": ((value - min) / (max - min)) * 100 + "%",
          } as CSSProperties
        }
      />
      <output>{text}</output>
    </label>
  );
}

function Palette({
  background,
  change,
}: {
  background?: string;
  change: (value?: string) => void;
}) {
  const colors = [...paper, "transparent"];
  const value = background?.toLowerCase();
  const custom = value && !colors.includes(value);
  return (
    <div>
      <div className={css.label}>
        Background
        <button type="button" disabled={!value} onClick={() => change()}>
          {value ? "Reset" : "Auto"}
        </button>
      </div>
      <div className={css.palette} role="group" aria-label="Background color">
        {colors.map((color) => (
          <button
            type="button"
            key={color}
            title={color}
            aria-label={color}
            aria-pressed={value === color}
            className={color === "transparent" ? "transparent" : undefined}
            style={{ backgroundColor: color }}
            onClick={() => change(color)}
          >
            {value === color && <Check size={16} />}
          </button>
        ))}
        <label
          className={css.custom}
          title={custom ? value : "Custom background"}
          data-picked={custom}
          style={custom ? { background: value } : undefined}
        >
          {!custom && <Plus />}
          <input
            type="color"
            value={value && value !== "transparent" ? value : "#6455f5"}
            aria-label="Custom background"
            onChange={(e) => change(e.target.value)}
          />
        </label>
      </div>
    </div>
  );
}

export default function Playground({
  initial,
  initialFormat = "svg",
  error,
}: {
  initial: Settings;
  initialFormat: Format;
  error: string;
}) {
  const origin = useOrigin();
  const [warning, warn] = useState(error);
  const [draft, setDraft] = useState(initial);
  const [format, setFormat] = useState<Format>(initialFormat);
  const options = { ...draft, seed: draft.seed.trim() || "Nora" };
  const {
    style,
    shape = "circle",
    scale = 100,
    rotate = 0,
    flip = false,
    size = 512,
    background,
    traits = {},
  } = options;
  const info = getStyle(style);
  const motion = options.motion ?? info.animated;
  const preview = format === "png" ? { ...options, motion: false } : options;
  const editLink =
    origin + playPath(options) + (format === "png" ? "&format=png" : "");
  const image = avatarPath(preview, format);
  const animationLabel =
    format === "png"
      ? "Animation is available for SVG"
      : motion
        ? "Pause animation"
        : "Play animation";

  function edit(patch: Partial<Settings>) {
    warn("");
    setDraft((prev) => ({ ...prev, ...patch }));
  }
  function trait(name: string, value: string) {
    const next = { ...traits };
    if (value) next[name] = value;
    else delete next[name];
    edit({ traits: next });
  }
  function reset() {
    setDraft({ style, seed: options.seed });
    setFormat("svg");
    warn("");
  }
  function share() {
    if (navigator.share) {
      navigator.share({ url: editLink }).catch(() => {});
    } else {
      window.open(image, "_blank", "noopener,noreferrer");
    }
  }
  return (
    <Site settings={options}>
      <div className="wide page-body">
        <div className="page-top">
          <h1>Playground</h1>
          <div className={css.headActions}>
            <button
              type="button"
              className={css.reset}
              aria-label="Reset settings"
              title="Reset settings"
              onClick={reset}
            >
              <RotateCcw />
            </button>
            <CopyButton label="Copy link" value={editLink} />
            <a className="act primary" href={image + "&download=1"} download>
              <ArrowDownToLine size={17} /> Download {format.toUpperCase()}
            </a>
          </div>
        </div>
        {warning && (
          <p className={css.warning} role="alert">
            Couldn’t load that design. {warning} Showing the default instead.
          </p>
        )}
        <div className={css.editor}>
          <div className={css.stage}>
            <div className={css.tools}>
              <button
                type="button"
                aria-pressed={flip}
                onClick={() => edit({ flip: !flip })}
                aria-label="Flip horizontally"
                title="Flip horizontally"
              >
                <FlipHorizontal />
              </button>
              <button
                type="button"
                disabled={format === "png"}
                onClick={() => edit({ motion: !motion })}
                aria-label={animationLabel}
                title={animationLabel}
              >
                {motion && format === "svg" ? <Pause /> : <Play />}
              </button>
            </div>
            <div className={css.preview} key={style}>
              <Graphic alt={info.name + " avatar"} options={preview} />
            </div>
            <div
              className={css.variations}
              data-shape={shape}
              role="group"
              aria-label="Example names"
            >
              {examples.slice(0, 7).map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-label={"Use seed " + name}
                  aria-pressed={options.seed === name}
                  title={name}
                  onClick={() => edit({ seed: name })}
                >
                  <Graphic
                    options={{ ...options, seed: name, motion: false }}
                  />
                </button>
              ))}
            </div>
          </div>
          <aside className={css.tuning} aria-label="Avatar settings">
            <Seed value={draft.seed} set={(seed) => edit({ seed })} />
            <div className="avatar-toolbar">
              <StyleSwitch
                options={options}
                onChange={(style) => edit({ style })}
              />
              <ShapeSwitch
                value={shape}
                onChange={(shape) => edit({ shape })}
              />
            </div>
            <div className={css.traits}>
              {Object.entries(info.options).map(([key, list]) => (
                <label key={key}>
                  {key}
                  <span className={css.field}>
                    <select
                      value={traits[key] ?? ""}
                      onChange={(e) => trait(key, e.target.value)}
                    >
                      <option value="">Auto</option>
                      {list.map((val) => (
                        <option value={val} key={val}>
                          {val}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={15} />
                  </span>
                </label>
              ))}
            </div>
            <Palette
              background={background}
              change={(background) => edit({ background })}
            />
            <div className={css.ranges}>
              <Slider
                label="Scale"
                min={50}
                max={150}
                unit="%"
                value={scale}
                change={(scale) => edit({ scale })}
              />
              <Slider
                label="Rotate"
                min={-180}
                max={180}
                unit="°"
                value={rotate}
                change={(rotate) => edit({ rotate })}
              />
            </div>
            <div className={css.export}>
              <div className="choice-group" role="group" aria-label="Format">
                {(["svg", "png"] as const).map((f) => (
                  <button
                    type="button"
                    key={f}
                    aria-pressed={format === f}
                    onClick={() => setFormat(f)}
                  >
                    {f.toUpperCase()}
                  </button>
                ))}
              </div>
              <label className={css.size}>
                Size
                <span className={css.field}>
                  <select
                    value={size}
                    onChange={(e) => edit({ size: Number(e.target.value) })}
                  >
                    {[...new Set([32, 64, 128, 256, 512, 1024, 2048, size])]
                      .sort((a, b) => a - b)
                      .map((n) => (
                        <option value={n} key={n}>
                          {n} px
                        </option>
                      ))}
                  </select>
                  <ChevronDown size={15} />
                </span>
              </label>
            </div>
          </aside>
        </div>
        <details className={css.code}>
          <summary>
            <CodeXml size={18} /> Code &amp; links <ChevronDown size={16} />
          </summary>
          <Snippets options={preview} format={format} />
          <div className={css.codeLinks}>
            <CopyButton label="Copy SVG" value={createAvatar(preview)} />
            <a
              href={avatarPath(preview, "json")}
              target="_blank"
              rel="noreferrer"
            >
              JSON <ArrowUpRight size={15} />
            </a>
            <button onClick={share} type="button">
              Share or open <Share2 size={15} />
            </button>
            <Link
              href={
                "/styles/" + style + "?seed=" + encodeURIComponent(options.seed)
              }
            >
              About {info.name} <ArrowUpRight size={15} />
            </Link>
          </div>
        </details>
      </div>
    </Site>
  );
}
