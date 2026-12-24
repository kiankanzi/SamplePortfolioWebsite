"use client";

import { useState } from "react";
import Image from "next/image";
import { WarmLink } from "@/components/ui/warm-link";

/*
  Twelve names and one picture. The picture follows the name under the pointer or the
  keyboard focus; each one is downloaded the first time it is asked for. Touch screens and
  narrow windows get the names alone.
*/
export function MaisonLedger({ maisons }) {
  const [active, setActive] = useState(0);
  const [asked, setAsked] = useState([0]);
  const show = (i) => {
    setActive(i);
    setAsked((list) => (list.includes(i) ? list : [...list, i]));
  };
  return (
    <div className="mt-14 lg:grid lg:grid-cols-12 lg:gap-16">
      <ul className="border-b border-line lg:col-span-7">
        {maisons.map((m, i) => (
          <li key={m.slug} className="border-t border-line">
            <WarmLink
              href={`/brands/${m.slug}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && show(i)}
              onFocus={() => show(i)}
              className="group flex items-baseline justify-between gap-6 py-4 lg:py-[1.15rem]"
            >
              <span className="font-display text-3xl font-light leading-none tracking-tight transition-colors duration-300 group-hover:text-brass lg:text-[2.6rem]">{m.name}</span>
              <span className="shrink-0 text-right text-xs text-stone sm:text-sm">
                {m.city ?? m.country}, <span className="num">{m.founded}</span>
              </span>
            </WarmLink>
          </li>
        ))}
      </ul>
      <div className="hidden lg:col-span-5 lg:block" aria-hidden>
        <div className="tile sticky top-[14vh] h-[72vh] overflow-hidden">
          {maisons.map((m, i) =>
            asked.includes(i) && m.image ? (
              <Image
                key={m.slug}
                src={m.image}
                alt=""
                fill
                sizes="80vw"
                className={`object-cover object-[80%_50%] transition-[opacity,transform] duration-700 ease-[var(--ease-lux)] ${active === i ? "opacity-100" : "scale-[1.04] opacity-0"}`}
              />
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}
