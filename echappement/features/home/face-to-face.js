"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Rise } from "@/components/motion/scroll";
import { Swap } from "@/components/motion/swap";
import { Pill } from "./parts";
import { front } from "./photos";

const NEEDS = [
  { href: "/watches?price=under-10k", label: "Under $10,000" },
  { href: "/collections/divers", label: "Made for water" },
  { href: "/watches?movement=manual", label: "Wound by hand" },
  { href: "/design", label: "Drawn by you" },
];

/*
  Two watches at one scale, either side of the line where the ground changes tone. Each side is
  chosen from its own list; choosing the watch that is already opposite makes them trade places.
*/
export function FaceToFace({ watches, rows }) {
  const [pair, setPair] = useState([0, 1]);
  const choose = (side, i) => setPair(([a, b]) => (side === 0 ? [i, i === b ? a : b] : [i === a ? b : a, i]));
  const [left, right] = pair.map((i) => watches[i]);
  return (
    <section aria-labelledby="compare-title" className="relative overflow-hidden bg-[linear-gradient(to_right,var(--color-paper)_50%,var(--color-linen-2)_50%)] pb-20 pt-20 lg:pb-28 lg:pt-28">
      <div className="shell">
        <Rise group className="max-w-[calc(50%-var(--gutter))] max-lg:max-w-none">
          <p className="kicker text-stone max-lg:text-ink-soft">Compare</p>
          <h2 id="compare-title" className="display display-lg mt-5 text-balance">
            Put two side by side
          </h2>
        </Rise>

        <div className="mt-8 grid grid-cols-2 lg:mt-4 lg:grid-cols-[1fr_minmax(24rem,30rem)_1fr]">
          <Side watches={watches} watch={left} index={pair[0]} other={right} label="First watch" from={-28} onChange={(i) => choose(0, i)} className="pr-3 lg:order-1 lg:pr-0" />
          <Side watches={watches} watch={right} index={pair[1]} other={left} label="Second watch" from={28} onChange={(i) => choose(1, i)} className="pl-3 lg:order-3 lg:pl-0" />

          <div className="col-span-2 mt-10 lg:order-2 lg:col-span-1 lg:mt-0 lg:self-center">
            <table className="num w-full table-fixed border-collapse text-[0.9375rem]">
              <caption className="sr-only">
                {left.name} and {right.name}, side by side
              </caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">{left.name}</th>
                  <th scope="col">Measure</th>
                  <th scope="col">{right.name}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([key, label]) => (
                  <tr key={key} className="border-t border-line last:border-b">
                    <td className="w-[36%] py-3.5 pr-2 text-right max-lg:text-left">{left[key]}</td>
                    <th scope="row" className="px-2 py-3.5 text-center text-[0.8125rem] font-normal leading-tight text-ink-soft">
                      {label}
                    </th>
                    <td className="w-[36%] py-3.5 pl-2 text-left max-lg:text-right">{right[key]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-8 flex justify-center">
              <Pill href={`/compare?w=${left.slug},${right.slug}`}>Compare them in full</Pill>
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 lg:mt-20">
          <p className="font-display text-2xl leading-snug max-lg:pr-3 sm:text-3xl">Not decided? Start from what matters.</p>
          <ul className="flex flex-col items-start gap-x-8 gap-y-1 pl-3 sm:flex-row sm:flex-wrap lg:justify-end lg:pl-10">
            {NEEDS.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-11 items-center">
                  <span className="link link-static">{n.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Side({ watches, watch, index, label, from, onChange, className }) {
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <Swap id={watch.slug} shift={from} className="relative aspect-[820/1079] w-full max-w-[27rem]">
        <Image src={front(watch.slug)} alt={`${watch.brand} ${watch.name}`} fill sizes="(min-width: 1024px) 27rem, 48vw" quality={80} className="object-contain" />
      </Swap>
      <label className="relative mt-4 block w-full max-w-[23rem] cursor-pointer border-b border-line-strong transition-colors hover:border-ink-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-brass">
        <span className="sr-only">{label}</span>
        <span aria-hidden className="block text-[0.8125rem] text-ink-soft">{watch.brand}</span>
        {/* The visible name wraps on phones; the list itself lies over it, invisible. */}
        <span aria-hidden className="flex items-end justify-between gap-2 pb-3">
          <span className="min-h-[2.4em] font-display text-xl leading-[1.2] sm:min-h-0 sm:text-2xl">{watch.name}</span>
          <ChevronDown className="mb-1 size-4 shrink-0" strokeWidth={1.4} />
        </span>
        <select value={index} onChange={(e) => onChange(Number(e.target.value))} className="absolute inset-0 w-full cursor-pointer opacity-0">
          {watches.map((w, i) => (
            <option key={w.slug} value={i}>
              {w.brand} {w.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
