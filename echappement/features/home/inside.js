"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Box, X } from "lucide-react";
import { Rise, Widen } from "@/components/motion/scroll";
import { useInView } from "@/hooks/use-in-view";
import { hasWebGL } from "@/hooks/use-webgl";
import { More } from "./parts";
import { photo } from "./photos";

const WatchStage = dynamic(() => import("@/features/watch3d/watch-stage").then((mod) => mod.WatchStage), { ssr: false, loading: () => null });

// Where each part stands on the line-up photograph, as a share of its width.
const AT = { crystal: 10.9, bezel: 19.5, hands: 27.4, dial: 34.2, case: 44.2, crown: 52.8, movement: 56, gearTrain: 60.2, balance: 64.3, caseBack: 84.6 };

/*
  A whole watch on one axis. The photograph is what everybody gets; the live model is a choice,
  downloaded and drawn only after the button is pressed. It opens in the same position as the
  photograph, and the slider closes it into a watch again.
*/
export function Inside({ watch, parts }) {
  const box = useRef(null);
  const explode = useRef(1);
  const [view, setView] = useState("still"); // "still" | "live" | "unavailable"
  const [ready, setReady] = useState(false);
  const [part, setPart] = useState("dial");
  const { inView } = useInView(box, { rootMargin: "0px" });
  const live = view === "live";
  const current = parts.find((p) => p.key === part);

  const toggle = () => {
    explode.current = 1;
    setReady(false);
    setView(live ? "still" : hasWebGL() ? "live" : "unavailable");
  };

  return (
    <section id="inside" aria-labelledby="inside-title" className="dark-band relative scroll-mt-[calc(-1*var(--header-h)-1rem)] overflow-hidden py-20 lg:py-28">
      <Widen />
      <div className="shell flex flex-col gap-x-16 gap-y-6 lg:flex-row lg:items-end lg:justify-between">
        <Rise group>
          <p className="kicker text-stone">Inside the watch</p>
          <h2 id="inside-title" className="display display-lg mt-5 max-w-[14ch] text-balance">
            Every part, in the order you would meet it
          </h2>
        </Rise>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <button type="button" onClick={toggle} aria-pressed={live} className="btn btn-primary">
            {live ? <X className="size-4" strokeWidth={1.4} aria-hidden /> : <Box className="size-4" strokeWidth={1.4} aria-hidden />}
            {live ? (ready ? "Close 3D" : "Preparing…") : "Take it apart in 3D"}
          </button>
          <More href={`/viewer?watch=${watch.slug}`}>Open the 3D atelier</More>
        </div>
      </div>

      <div ref={box} className="relative mt-10 lg:mt-6">
        <div className={`no-scrollbar overscroll-x-contain ${live ? "overflow-hidden" : "max-sm:overflow-x-auto"}`}>
          <div className="relative mx-auto aspect-[8/3] max-w-[120rem] max-sm:w-[215vw]">
            <Image
              src={photo("lineup")}
              alt="A diving watch taken apart along one axis: crystal, bezel, hands, dial, case and crown, movement plate, wheels, bridges and case back"
              fill
              sizes="(min-width: 640px) 100vw, 215vw"
              quality={80}
              className={`object-cover transition-opacity duration-500 ${live && ready ? "opacity-0" : ""}`}
            />
            {/* The tick under the part being read about. As wide as the picture, so a percentage places it. */}
            {AT[part] && !live && (
              <span aria-hidden style={{ transform: `translateX(${AT[part]}%)` }} className="absolute inset-x-0 bottom-0 h-[9%] transition-transform duration-600 ease-lux max-lg:hidden">
                <span className="block h-full w-px bg-brass" />
              </span>
            )}
          </div>
        </div>
        {live && (
          <WatchStage
            mode="product"
            appearance={watch.appearance}
            sizeMm={watch.caseDiameterMm}
            caption={watch.caption}
            explode={explode}
            zoom={false}
            active={inView}
            initialRotation={[0.08, -0.98, 0]}
            cameraPosition={[0, 1.9, 20.6]}
            onReady={() => setReady(true)}
            className={`!absolute inset-0 cursor-grab mask-y-from-88% transition-opacity duration-500 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`}
          />
        )}
      </div>

      <div className="shell">
        {live ? (
          <div className="mx-auto mt-6 max-w-xl text-sm text-ink-soft">
            <label className="flex items-center gap-5">
              <span>Together</span>
              <input type="range" min="0" max="100" defaultValue="100" aria-label="How far the watch is taken apart" onInput={(e) => (explode.current = Number(e.target.value) / 100)} className="range-lux w-full" />
              <span>Apart</span>
            </label>
            <p className="mt-4 text-center text-stone">
              <Link href={`/watches/${watch.slug}`} className="link transition-colors hover:text-ink">
                {watch.name}
              </Link>
              . Drag to turn it.
            </p>
          </div>
        ) : (
          <p className="mt-5 min-h-6 text-center text-[0.9375rem] text-ink-soft max-lg:hidden" aria-live="off">
            <span className="text-ink">{current.name}.</span> {current.material}.
          </p>
        )}
        {view === "unavailable" && (
          <p role="status" className="mt-4 text-center text-sm text-ink-soft">
            3D is switched off in this browser. The anatomy page shows every part in pictures.
          </p>
        )}
        <ul className="mt-8 grid grid-cols-2 border-t border-line sm:grid-cols-3 lg:mt-10 lg:flex lg:justify-between lg:border-t-0">
          {parts.map((p) => (
            <li key={p.key} className="max-lg:border-b max-lg:border-line">
              <Link
                href={`/anatomy#${p.key}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPart(p.key)}
                onFocus={() => setPart(p.key)}
                className={`flex min-h-12 items-center text-[0.9375rem] transition-colors lg:min-h-11 lg:border-t lg:pt-1 lg:text-sm lg:duration-300 ${part === p.key ? "text-ink-soft lg:border-brass lg:text-ink" : "text-ink-soft lg:border-transparent lg:text-stone lg:hover:text-ink"}`}
              >
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
