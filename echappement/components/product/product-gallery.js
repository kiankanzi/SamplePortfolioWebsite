"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, Image as ImageIcon } from "lucide-react";
import { useInView } from "@/hooks/use-in-view";
import { hasWebGL } from "@/hooks/use-webgl";
import { SharedWatch } from "@/components/motion/shared-watch";

const WatchStage = dynamic(() => import("@/features/watch3d/watch-stage").then((m) => m.WatchStage), { ssr: false });

/*
  Product imagery: four still renders, and a live 3D view the visitor can turn and zoom.
  The 3D bundle only downloads when the visitor asks for it.
*/
export function ProductGallery({ slug, images, name, appearance, sizeMm, caption, model3d }) {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState("photo");
  const [ready, setReady] = useState(false);
  const explode = useRef(0);
  const swipe = useRef(null);
  const frame = useRef(null);
  const { inView } = useInView(frame, { rootMargin: "0px" });
  const [unavailable, setUnavailable] = useState(false);

  const show = (view) => {
    if (view === "3d" && !hasWebGL()) return setUnavailable(true);
    if (view === "photo") setReady(false); // the 3D stage unmounts, and announces itself again next time
    setMode(view);
  };
  // Stills answer to a sideways swipe on touch; vertical movement still scrolls the page.
  const onTouchStart = (e) => {
    swipe.current = mode === "photo" && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e) => {
    if (!swipe.current) return;
    const dx = e.changedTouches[0].clientX - swipe.current.x;
    const dy = e.changedTouches[0].clientY - swipe.current.y;
    swipe.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    setIndex((i) => Math.min(images.length - 1, Math.max(0, i + (dx < 0 ? 1 : -1))));
  };

  return (
    <div className="lg:sticky lg:top-[calc(var(--header-h)+1rem)]">
      <div
        ref={frame}
        className={`tile relative aspect-[4/5] sm:aspect-square lg:aspect-[5/6] ${mode === "photo" ? "touch-pan-y" : ""}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {mode === "photo" && (
          <SharedWatch slug={slug}>
            <div className="absolute inset-0">
              {images.map((img, i) => (
                <Image
                  key={img.url}
                  src={img.url}
                  alt={i === index ? img.alt : ""}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className={`object-contain transition-[opacity,scale] duration-400 ease-lux ${i === index ? "scale-100 opacity-100" : "scale-[1.02] opacity-0"}`}
                />
              ))}
            </div>
          </SharedWatch>
        )}
        {mode === "3d" && (
          <>
            {!ready && <p className="absolute inset-0 grid place-items-center text-sm text-stone">Preparing the 3D model…</p>}
            <div className={`absolute inset-0 transition-opacity duration-400 ${ready ? "opacity-100" : "opacity-0"}`}>
              <WatchStage
                mode="product"
                appearance={appearance}
                sizeMm={sizeMm}
                caption={caption}
                model3d={model3d?.url ? model3d : null}
                explode={explode}
                active={inView}
                onReady={() => setReady(true)}
              />
            </div>
            <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-control bg-paper px-3 py-1.5 text-xs text-ink-soft">Drag to turn · pinch or scroll to zoom</p>
          </>
        )}
        {unavailable ? (
          <p role="status" className="absolute right-4 top-4 text-sm text-ink-soft">3D is switched off in this browser.</p>
        ) : (
          <div className="absolute right-3 top-3 grid grid-cols-2 rounded-control bg-paper p-1 shadow-soft" role="group" aria-label="View">
            <span aria-hidden className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-[0.3125rem] bg-linen-2 transition-[translate] duration-300 ease-lux ${mode === "3d" ? "translate-x-full" : ""}`} />
            {[
              ["photo", "Stills", ImageIcon],
              ["3d", "3D", Box],
            ].map(([view, label, Icon]) => (
              <button
                key={view}
                type="button"
                onClick={() => show(view)}
                aria-pressed={mode === view}
                className={`relative flex h-10 touch-manipulation items-center justify-center gap-2 rounded-[0.3125rem] px-3.5 text-[0.8125rem] transition-colors ${mode === view ? "text-ink" : "text-stone hover:text-ink"}`}
              >
                <Icon className="size-3.5" aria-hidden /> {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3" aria-label={`${name} images`}>
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => {
                  setIndex(i);
                  show("photo");
                }}
                aria-label={`Show image ${i + 1}: ${img.alt}`}
                aria-current={mode === "photo" && i === index}
                className={`tile relative block aspect-square w-full touch-manipulation transition-[opacity,box-shadow] ${mode === "photo" && i === index ? "shadow-[inset_0_0_0_1px_var(--color-brass)]" : "opacity-60 hover:opacity-100"}`}
              >
                <Image src={img.url} alt="" fill sizes="120px" className="object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
