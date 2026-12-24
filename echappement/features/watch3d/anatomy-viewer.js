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
import { hasWebGL } from "@/hooks/use-webgl";

const WatchStage = dynamic(() => import("./watch-stage").then((m) => m.WatchStage), {
  ssr: false,
  loading: () => null,
});

// Parts that are hidden inside the case: selecting one opens the watch so it can be seen.
const INTERNAL = new Set(["movement", "gearTrain", "balance"]);

/*
  The interactive anatomy viewer: orbit and zoom the watch, open and close the exploded view,
  scrub it with the slider, pick any of the eleven components in the canvas or the index,
  and read what it does. Works without WebGL too: the index and descriptions stay usable
  and a still render stands in for the canvas.

  `autoStart` is for the 3D Atelier, where the model is the page. Elsewhere the still render
  waits for a tap, on its button or on any control that needs the model.
*/
export function AnatomyViewer({ autoStart = false, appearance, sizeMm = 40, caption = "Automatic", model3d = null, poster, posterAlt, title, compact = false }) {
  const root = useRef(null);
  const frame = useRef(null);
  const stage = useRef(null);
  const explode = useRef(0);
  const slider = useRef(null);
  const readout = useRef(null);
  const tween = useRef(null);
  const [move, setMove] = useState(null); // { to } while the parts should travel there on their own
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [preset, setPreset] = useState("three");
  const [ready, setReady] = useState(false);
  const { seen } = useInView(root); // near the screen: time to load
  const { inView } = useInView(frame, { rootMargin: "0px" }); // the picture itself on screen: draw
  const reduced = useReducedMotion();
  const [asked, setAsked] = useState(false);
  const wanted = asked || (autoStart && seen);
  const webgl = wanted ? hasWebGL() : null; // null: not asked yet

  // A single uploaded mesh cannot be taken apart; only a model with a part map can.
  const glbUsable = model3d?.url && gltfHasParts(model3d);
  const stageModel = glbUsable ? model3d : null;

  const paint = useCallback((v) => {
    if (slider.current) slider.current.value = String(Math.round(v * 100));
    if (readout.current) readout.current.textContent = `${String(Math.round(v * 100)).padStart(2, "0")}%`;
  }, []);

  const animateTo = useCallback((to) => {
    setAsked(true);
    setOpened(to > 0.5);
    setMove({ to });
  }, []);

  // Runs once the model is on screen, so nothing is missed while it downloads. The tween library
  // travels with the 3D code, not with the page.
  useEffect(() => {
    if (!move || !ready) return;
    if (reduced) {
      explode.current = move.to;
      paint(move.to);
      return;
    }
    let cancelled = false;
    import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      const state = { v: explode.current };
      tween.current = gsap.to(state, {
        v: move.to,
        duration: 1.6 + Math.abs(move.to - state.v) * 0.8,
        ease: "power3.inOut",
        onUpdate: () => {
          explode.current = state.v;
          paint(state.v);
        },
      });
    });
    return () => {
      cancelled = true;
      tween.current?.kill();
    };
  }, [move, ready, reduced, paint]);

  const select = useCallback(
    (key) => {
      setSelected((current) => {
        const next = current === key ? null : key;
        if (next && INTERNAL.has(next) && stage.current && explode.current < 0.6) animateTo(1);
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
    setAsked(true);
    setMove(null); // the hand takes over from the animation
    const v = Number(e.target.value) / 100;
    explode.current = v;
    paint(v);
    setOpened(v > 0.5);
  };

  const part = selected ? PART_BY_KEY[selected] : null;
  const show3d = webgl === true;

  return (
    <div ref={root} className={`grid grid-cols-1 gap-px bg-line ${compact ? "" : "lg:grid-cols-[minmax(0,1fr)_23rem]"}`}>
      <div className="relative bg-paper">
        <div ref={frame} className={`tile relative rounded-none ${compact ? "aspect-square sm:aspect-[4/3]" : "aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:h-[min(78vh,52rem)]"}`}>
          {poster && (
            <Image
              src={poster}
              alt={posterAlt || "The watch"}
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
          {!wanted && (
            <button type="button" onClick={() => setAsked(true)} className="btn btn-primary !absolute bottom-5 left-1/2 -translate-x-1/2">
              <Box className="size-4" strokeWidth={1.4} aria-hidden /> Turn it in 3D
            </button>
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-6">
            <div>
              <p className="eyebrow">{title || "Exploded view"}</p>
              {/* On its own ground once the watch is live: the bracelet can pass behind it. */}
              <p className={`mt-2 w-fit font-display text-sm text-ink-soft ${ready && show3d ? "-mx-2 rounded-control bg-paper px-2 py-0.5" : ""}`}>
                {webgl === false ? "3D is unavailable on this device" : !wanted ? "Eleven components, front to back" : !ready ? "Preparing the 3D model…" : hovered ? PART_BY_KEY[hovered]?.name : "Drag to turn · pinch or scroll to zoom"}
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
            {opened ? "Assemble" : "Open the watch"}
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
            {Object.entries(CAMERA_PRESETS).filter(([key]) => key !== "strap").map(([key, p]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setAsked(true);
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
