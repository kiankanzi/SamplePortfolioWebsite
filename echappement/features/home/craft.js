"use client";

import { useState } from "react";
import Image from "next/image";
import { Drift, Rise, Widen } from "@/components/motion/scroll";
import { More, Pill } from "./parts";
import { photo } from "./photos";

const STAGES = [
  {
    key: "craft-winding",
    name: "The mainspring stores it",
    text: "A coiled strip of alloy, wound by the crown or by the movement of the wrist. Fully wound, it runs most watches for about two days.",
    alt: "The ratchet wheel that winds the mainspring, its face snailed, held by a polished screw",
  },
  {
    key: "craft",
    name: "The gear train passes it on",
    text: "Each wheel turns faster than the one before it. The fourth carries the seconds hand.",
    alt: "A watch movement up close: striped bridges with polished edges, gilt wheels, rubies and blued screws",
  },
  {
    key: "craft-balance",
    name: "The balance counts it out",
    text: "It swings there and back, usually four times a second, and each time lets the train move on by one tooth.",
    alt: "The balance wheel and its blued hairspring under a single bridge",
  },
];

/*
  The movement, filling the band. The three sentences are the controls: each one brings its own
  photograph, downloaded when it is first asked for, and the picture changes once it is there.
*/
export function Craft() {
  const [stage, setStage] = useState(1);
  const [asked, setAsked] = useState([1]);
  const [ready, setReady] = useState([1]);
  const [picture, setPicture] = useState(1);
  if (picture !== stage && ready.includes(stage)) setPicture(stage);
  const add = (i) => (list) => (list.includes(i) ? list : [...list, i]);
  const show = (i) => {
    setStage(i);
    setAsked(add(i));
  };
  return (
    <section aria-labelledby="craft-title" className="dark-band relative isolate overflow-hidden lg:min-h-[min(100svh,64rem)]">
      <Widen />
      <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[3/2] lg:absolute lg:inset-y-0 lg:left-0 lg:-z-10 lg:aspect-auto lg:w-[76%]">
        <Drift by={5} className="absolute inset-x-0 -inset-y-[6%]">
          {STAGES.map((s, i) =>
            asked.includes(i) ? (
              <Image
                key={s.key}
                src={photo(s.key)}
                alt={picture === i ? s.alt : ""}
                fill
                sizes="(min-width: 1024px) 76vw, 130vw"
                quality={80}
                loading={i === 1 ? "lazy" : "eager"}
                onLoad={() => setReady(add(i))}
                className={`object-cover transition-[opacity,scale] duration-[900ms] ease-lux ${picture === i ? "" : "scale-[1.03] opacity-0"}`}
              />
            ) : null,
          )}
        </Drift>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-paper to-transparent lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[52%] lg:bg-linear-to-l" />
      </div>

      <div className="shell flex items-center lg:min-h-[min(100svh,64rem)] lg:justify-end">
        <Rise group className="w-full pb-20 pt-4 lg:w-[32rem] lg:py-28 xl:w-[35rem]">
          <p className="kicker text-ink-soft">The art of time</p>
          <h2 id="craft-title" className="display display-lg mt-5 text-balance">
            One spring, let go four times a second
          </h2>
          <p className="mt-6 max-w-[30rem] text-ink-soft">Nothing in a mechanical watch is electric. You wind a spring, and every part after it is there to make it unwind in equal steps.</p>
          <ul className="mt-9 border-b border-line">
            {STAGES.map((s, i) => (
              <li key={s.key} className="border-t border-line">
                <button
                  type="button"
                  aria-pressed={stage === i}
                  onClick={() => show(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && show(i)}
                  className={`block w-full touch-manipulation py-4 text-left font-display text-[1.375rem] leading-tight transition-colors duration-300 sm:text-2xl ${stage === i ? "text-ink" : "text-stone hover:text-ink-soft"}`}
                >
                  {s.name}
                </button>
                <div className="expand" data-open={stage === i}>
                  <p className="max-w-[28rem] text-[0.9375rem] text-ink-soft">
                    <span className="block pb-5">{s.text}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Pill href="/anatomy" outline>
              Discover the craft
            </Pill>
            <More href="/complications">Work a tourbillon by hand</More>
          </div>
        </Rise>
      </div>
    </section>
  );
}
