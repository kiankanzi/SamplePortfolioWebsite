"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, RotateCcw } from "lucide-react";
import { PARTS, PART_BY_KEY } from "./parts";
import { CAMERA_PRESETS } from "./camera-presets";
import { gltfHasParts } from "./gltf-flags";
import { useInView } from "@/hooks/use-in-view";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useWebGL } from "@/hooks/use-webgl";

const WatchStage = dynamic(() => import("./watch-stage").then((m) => m.WatchStage), {
  ssr: false,
  loading: () => null,
});

// Parts that are hidden inside the case: selecting one opens the watch so it can be seen.
const INTERNAL = new Set(["movement", "gearTrain", "balance"]);

// Eased 0→1 progress on animation frames; returns a function that stops it.
function animate(duration, onUpdate) {
  let frame;
  let start;
  const step = (now) => {
    start ??= now;
    const t = Math.min(1, (now - start) / duration);
    onUpdate(t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
    if (t < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/*
  The interactive anatomy viewer: orbit and zoom the watch, open and close the exploded view,
  scrub it with the slider, pick any of the eleven components in the canvas or the index,
  and read what it does. Works without WebGL too: the index and descriptions stay usable
  and a still render stands in for the canvas. With `onDemand` the still stays, and the 3D bundle
  isn't downloaded, until the visitor first uses a control.
*/
export function AnatomyViewer({ appearance, sizeMm = 40, caption = "Automatic", model3d = null, poster, posterAlt, title, compact = false, onDemand = false }) {
  const root = useRef(null);
  const stage = useRef(null);
  const explode = useRef(0);
  const slider = useRef(null);
  const readout = useRef(null);
  const tween = useRef(null);
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [preset, setPreset] = useState("three");
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(!onDemand);
  const { inView, seen } = useInView(root);
  const reduced = useReducedMotion();
  const webgl = useWebGL();

  // A single uploaded mesh cannot be taken apart; only a model with a part map can.
  const glbUsable = model3d?.url && gltfHasParts(model3d);
  const stageModel = glbUsable ? model3d : null;

  const paint = useCallback((v) => {
    if (slider.current) slider.current.value = String(Math.round(v * 100));
    if (readout.current) readout.current.textContent = `${String(Math.round(v * 100)).padStart(2, "0")}%`;
  }, []);

  const animateTo = useCallback(
    (to) => {
      tween.current?.();
      setStarted(true);
      setOpened(to > 0.5);
      if (reduced) {
        explode.current = to;
        paint(to);
        return;
      }
      const from = explode.current;
      tween.current = animate(1400 + Math.abs(to - from) * 600, (t) => {
        explode.current = from + (to - from) * t;
        paint(explode.current);
      });
    },
    [paint, reduced],
  );

  useEffect(() => () => tween.current?.(), []);

  const select = useCallback(
    (key) => {
      setStarted(true);
      setSelected((current) => {
        const next = current === key ? null : key;
        if (next && INTERNAL.has(next) && explode.current < 0.6) animateTo(1);
        return next;
      });
    },
    [animateTo],
  );

  const reset = () => {
    setSelected(null);
    setPreset("three");
    animateTo(0);
  };

  const onSlide = (e) => {
    tween.current?.();
    setStarted(true);
    const v = Number(e.target.value) / 100;
    explode.current = v;
    paint(v);
    setOpened(v > 0.5);
  };

  const part = selected ? PART_BY_KEY[selected] : null;
  const show3d = webgl !== false && seen && started;

  return (
    <div ref={root} className={`grid grid-cols-1 gap-px bg-line ${compact ? "" : "lg:grid-cols-[minmax(0,1fr)_23rem]"}`}>
      <div className="relative bg-paper">
        <div className={`tile relative rounded-none ${compact ? "aspect-square sm:aspect-[4/3]" : "aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:h-[min(78vh,52rem)]"}`}>
          {poster && (
            <Image
              src={poster}
              alt={posterAlt || "Exploded view of the watch"}
              fill
              sizes="(min-width: 1024px) 66vw, 100vw"
              className={`object-contain transition-opacity duration-400 ${ready && show3d ? "opacity-0" : "opacity-100"}`}
            />
          )}
          {show3d && (
            <div className={`absolute inset-0 transition-opacity duration-400 ${ready ? "opacity-100" : "opacity-0"}`}>
              <WatchStage
                ref={stage}
                mode="viewer"
                appearance={appearance}
                sizeMm={sizeMm}
                caption={caption}
                model3d={stageModel}
                explode={explode}
                selected={selected}
                hovered={hovered}
                onPick={select}
                onHover={setHovered}
                preset={preset}
                setPreset={setPreset}
                focusKey={selected}
                active={inView}
                onReady={() => setReady(true)}
              />
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-6">
            <div>
              <p className="eyebrow">{title || "Exploded view"}</p>
              <p className="mt-2 font-display text-sm text-ink-soft">
                {hovered ? PART_BY_KEY[hovered]?.name : webgl === false ? "3D is unavailable on this device" : !started ? "A studio still. Open it in 3D to turn it" : !ready ? "Preparing the 3D model…" : "Drag to turn · pinch or scroll to zoom"}
              </p>
            </div>
            <p className="num text-right text-sm text-stone">
              Open <span ref={readout} className="font-medium text-ink">00%</span>
            </p>
          </div>

          {model3d?.url && !glbUsable && (
            <p className="absolute inset-x-4 bottom-24 text-xs text-stone sm:inset-x-6">
              The uploaded model for this reference is a single mesh, so its parts cannot be separated. The anatomy below uses
              the atelier&rsquo;s reference build.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line px-4 py-4 sm:px-6">
          <button type="button" className="btn btn-primary btn-sm min-w-36" onClick={() => animateTo(opened ? 0 : 1)} disabled={webgl === false}>
            {started ? opened ? "Assemble" : "Open the watch" : <><Box className="size-4" strokeWidth={1.5} aria-hidden /> Open in 3D</>}
          </button>
          <label className="flex min-w-40 flex-1 items-center gap-3">
            <span className="sr-only">Exploded view amount</span>
            <input
              ref={slider}
              type="range"
              min="0"
              max="100"
              defaultValue="0"
              onInput={onSlide}
              className="range-lux w-full"
              disabled={webgl === false}
            />
          </label>
          <div className="flex items-center gap-1" role="group" aria-label="Camera angle">
            {Object.entries(CAMERA_PRESETS).map(([key, p]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStarted(true);
                  setPreset(key);
                }}
                aria-pressed={preset === key}
                className="chip min-w-11 justify-center px-3!"
              >
                {p.short}
              </button>
            ))}
          </div>
          <button type="button" onClick={reset} className="chip">
            <RotateCcw className="size-3.5" aria-hidden /> Reset
          </button>
        </div>
      </div>

      <aside className="flex flex-col bg-paper">
        <ol className={`${compact ? "flex overflow-x-auto" : "flex overflow-x-auto lg:block lg:overflow-visible"} border-b border-line`} aria-label="Components">
          {PARTS.map((p, i) => {
            const active = selected === p.key;
            return (
              <li key={p.key} className="shrink-0">
                <button
                  type="button"
                  onClick={() => select(p.key)}
                  onMouseEnter={() => setHovered(p.key)}
                  onMouseLeave={() => setHovered(null)}
                  aria-pressed={active}
                  className={`group flex w-full items-baseline gap-3 border-l px-4 min-h-11 py-2.5 text-left transition-colors lg:px-6 ${
                    active ? "border-ink bg-linen text-ink" : "border-transparent text-ink-soft hover:text-ink"
                  }`}
                >
                  <span className="num text-xs text-stone">{String(i + 1).padStart(2, "0")}</span>
                  <span className="whitespace-nowrap font-display text-base">{p.name}</span>
                  <span className={`ml-auto hidden text-xs text-stone ${compact ? "" : "lg:inline"}`}>{p.short}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="min-h-56 flex-1 p-4 sm:p-6" aria-live="polite">
          {part ? (
            <article key={part.key} className="animate-fade-up">
              <p className="eyebrow">Component {String(PARTS.indexOf(part) + 1).padStart(2, "0")} / 11</p>
              <h3 className="display display-sm mt-3">{part.name}</h3>
              <p className="mt-2 text-sm text-brass">{part.material}</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">{part.description}</p>
            </article>
          ) : (
            <div>
              <p className="eyebrow">Eleven components</p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Choose a component in the index or on the watch itself. The watch opens front to back, in the order a
                watchmaker would take it apart: crystal first, case back last.
              </p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
