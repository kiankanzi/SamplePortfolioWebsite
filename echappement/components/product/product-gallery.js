"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Box, Image as ImageIcon } from "lucide-react";
import { useWebGL } from "@/hooks/use-webgl";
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
  const webgl = useWebGL();
  const current = images[index];

  return (
    <div className="lg:sticky lg:top-[calc(var(--header-h)+1rem)]">
      <div className="relative aspect-[4/5] overflow-hidden tile sm:aspect-square lg:aspect-[5/6]">
        {mode === "photo" && (
          <SharedWatch slug={slug}>
            <div className="absolute inset-0">
              {images.map((img, i) => (
                <Image
                  key={img.url}
                  src={img.url}
                  alt={img.alt}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className={`object-contain transition-opacity duration-500 ${i === index ? "opacity-100" : "opacity-0"}`}
                />
              ))}
            </div>
          </SharedWatch>
        )}
        {mode === "3d" && (
          <>
            {!ready && <p className="absolute inset-0 grid place-items-center text-sm text-stone">Preparing the 3D model…</p>}
            <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
              <WatchStage
                mode="product"
                appearance={appearance}
                sizeMm={sizeMm}
                caption={caption}
                model3d={model3d?.url ? model3d : null}
                explode={explode}
                onReady={() => setReady(true)}
              />
            </div>
            <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs text-stone">Drag to turn · pinch or scroll to zoom</p>
          </>
        )}
        {webgl !== false && (
          <div className="absolute right-3 top-3 flex rounded-sm border border-line bg-paper/90 shadow-soft backdrop-blur-sm" role="group" aria-label="View">
            <button
              type="button"
              onClick={() => setMode("photo")}
              aria-pressed={mode === "photo"}
              className={`flex h-10 items-center gap-2 px-3 text-xs ${mode === "photo" ? "text-ink" : "text-stone hover:text-ink"}`}
            >
              <ImageIcon className="size-3.5" aria-hidden /> Stills
            </button>
            <button
              type="button"
              onClick={() => setMode("3d")}
              aria-pressed={mode === "3d"}
              className={`flex h-10 items-center gap-2 border-l border-line px-3 text-xs ${mode === "3d" ? "text-brass" : "text-stone hover:text-ink"}`}
            >
              <Box className="size-3.5" aria-hidden /> 3D
            </button>
          </div>
        )}
      </div>
      {mode === "photo" && images.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3" aria-label={`${name} images`}>
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1}: ${img.alt}`}
                aria-current={i === index}
                className={`relative block aspect-square w-full tile transition-opacity ${i === index ? "outline outline-1 outline-brass" : "opacity-60 hover:opacity-100"}`}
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
