"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Download, Link2, Shuffle, Trash2, Undo2 } from "lucide-react";
import { Field, FormError } from "@/components/ui/form";
import { Words } from "@/components/motion/words";
import { useShopActions } from "@/features/shop/shop-provider";
import { useInView } from "@/hooks/use-in-view";
import { useWebGL } from "@/hooks/use-webgl";
import { postJson } from "@/lib/client-fetch";
import { formatPrice } from "@/lib/format";
import { OPTIONS, STARTS, decode, describe, distance, encode, hasBezel, hasInsert, hasStrapTone, optionOf, startSrc, surprise, toAppearance, widthMm } from "./design";
import { removeDraft, saveDraft, useDrafts } from "./drafts";
import { WarmLink } from "@/components/ui/warm-link";

const WatchStage = dynamic(() => import("@/features/watch3d/watch-stage").then((m) => m.WatchStage), { ssr: false, loading: () => null });

// Each tab also moves the camera to where its choices show best.
const TABS = [
  { key: "start", label: "Start", view: "three" },
  { key: "case", label: "Case", view: "three" },
  { key: "dial", label: "Dial", view: "front" },
  { key: "hands", label: "Hands", view: "front" },
  { key: "strap", label: "Strap", view: "strap" },
];

export function Designer() {
  const { notify } = useShopActions();
  const [design, setDesign] = useState(STARTS[0].design);
  const [name, setName] = useState("My watch");
  const [past, setPast] = useState([]);
  const [tab, setTab] = useState("start");
  const [preset, setPreset] = useState("three");
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const stage = useRef(null);
  const box = useRef(null);
  const { inView } = useInView(box);
  const webgl = useWebGL();
  const drafts = useDrafts();
  // The panel answers at once; the model follows a moment later when it has to be rebuilt.
  const shown = useDeferredValue(design);
  const appearance = useMemo(() => toAppearance(shown), [shown]);

  // A shared link opens on its own design. Read after mount, so the server's page matches.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const linked = decode(new URLSearchParams(window.location.search).get("d"));
      if (linked) {
        setDesign(linked);
        setTab("case");
      }
      setMounted(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (!mounted) return;
    const id = setTimeout(() => window.history.replaceState(null, "", `?d=${encode(design)}`), 250);
    return () => clearTimeout(id);
  }, [design, mounted]);

  const change = (next) => {
    setPast((p) => [...p.slice(-29), design]);
    setDesign(next);
  };
  const set = (key, index) => index !== design[key] && change({ ...design, [key]: index });
  const undo = () => {
    if (!past.length) return;
    setDesign(past.at(-1));
    setPast(past.slice(0, -1));
  };
  const open = (key) => {
    setTab(key);
    setPreset(TABS.find((t) => t.key === key).view);
  };
  const title = name.trim() || "My watch";
  const link = () => `${window.location.origin}/design?d=${encode(design)}`;

  const share = async () => {
    const url = link();
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: `${title}, designed at Échappement`, url });
      } catch {
        // Closing the share sheet is not an error.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      notify("Link copied. Anyone who opens it sees this design.", "success");
    } catch {
      notify("Your browser blocked copying. The link is in the address bar.", "error");
    }
  };
  const picture = async () => {
    try {
      const { card } = await import("./picture");
      const blob = await card(stage.current, design, title);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "watch"}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch {
      notify("The picture could not be made. Please try again.", "error");
    }
  };
  const save = async () => {
    let thumb = null;
    if (stage.current) {
      try {
        thumb = (await import("./picture")).thumbnail(stage.current);
      } catch {
        // Saved without a picture.
      }
    }
    if (saveDraft({ name: title, code: encode(design), thumb })) notify(`${title} is saved in this browser.`, "success");
    else notify("Your browser does not allow saving here. Share the link to keep the design.", "error");
  };

  return (
    <>
      <section ref={box} aria-label="Design tool" className="relative lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(26rem,34rem)]">
        {/* The watch */}
        <div className="sticky top-0 z-10 h-[52svh] bg-obsidian pt-[var(--header-h)] lg:z-0  lg:h-[100svh]">
          <div className="relative h-full">
            {mounted && webgl && (
              <WatchStage
                mode="product"
                appearance={appearance}
                sizeMm={optionOf(shown, "size").value}
                preset={preset}
                setPreset={setPreset}
                glass="simple"
                spin={false}
                zoom={false}
                fov={30}
                active={inView}
                initialRotation={[0, 0, 0]}
                cameraPosition={[8.6, 4.4, 14]}
                windFrom={{ h: 10, m: 9 }}
                onReady={(state) => {
                  stage.current = state;
                  setTimeout(() => setReady(true), 120);
                }}
                className={`!absolute inset-0 cursor-grab transition-opacity duration-1000 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`}
              />
            )}
            {webgl === false && (
              <p className="absolute inset-0 m-auto h-fit max-w-xs text-center text-sm text-ivory-dim">The live model needs WebGL, which is switched off in this browser. You can still choose parts and send the design to an advisor.</p>
            )}
            <div className="absolute inset-y-0 left-[calc(var(--gutter)-0.75rem)] flex flex-col justify-center" role="group" aria-label="View">
              {[
                ["three", "¾"],
                ["front", "Front"],
                ["side", "Side"],
                ["back", "Back"],
              ].map(([key, label]) => (
                <button key={key} type="button" aria-pressed={preset === key} aria-label={key === "three" ? "Three-quarter view" : undefined} onClick={() => setPreset(key)} className={`min-h-11 min-w-11 px-3 text-left text-xs transition-colors ${preset === key ? "text-gold-soft" : "text-muted hover:text-ivory"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* The choices */}
        <div className="relative px-[var(--gutter)] pb-16 pt-8 lg:min-h-[100svh] lg:before:absolute lg:before:bottom-0 lg:before:left-0 lg:before:top-[calc(var(--header-h)+1rem)] lg:before:w-px lg:before:bg-line lg:px-10 lg:pt-[calc(var(--header-h)+2.5rem)] xl:px-14">
          <p className="eyebrow text-gold">The drawing board</p>
          <h1 className="display display-md mt-4">
            <Words text="Design your own watch" />
          </h1>

          <Tabs tab={tab} onChange={open} />

          <div id="design-panel" role="tabpanel" aria-labelledby={`design-tab-${tab}`} className="min-h-[24rem] pt-8">
            {tab === "start" && (
              <ul className="grid gap-px bg-line sm:grid-cols-2">
                {STARTS.map((s) => (
                  <li key={s.name} className="bg-obsidian">
                    <button
                      type="button"
                      aria-pressed={encode(s.design) === encode(design)}
                      onClick={() => {
                        change(s.design);
                        setPreset("three");
                      }}
                      className="group flex h-full w-full items-start gap-4 py-5 pr-4 text-left sm:px-4"
                    >
                      <span className="relative block h-20 w-16 shrink-0 bg-surface">
                        <Image src={startSrc(s.key)} alt="" fill sizes="96px" className="object-contain" />
                        <span aria-hidden className={`absolute inset-x-0 -bottom-px h-px bg-gold transition-transform duration-500 ease-[var(--ease-lux)] ${encode(s.design) === encode(design) ? "scale-x-100" : "scale-x-0"}`} />
                      </span>
                      <span className="pt-1">
                        <span className="block font-display text-xl leading-tight group-hover:text-gold-soft">{s.name}</span>
                        <span className="mt-1.5 block text-xs leading-relaxed text-muted">{s.note}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {tab === "case" && (
              <>
                <Choice k="shape" legend="Shape" design={design} set={set} />
                <Choice k="size" legend="Width" design={design} set={set} text={(o) => `${Math.round(o.value * optionOf(design, "shape").width)} mm`} now={`${widthMm(design)} mm`} />
                <Choice k="metal" legend="Metal" design={design} set={set} swatch />
                {hasBezel(design) ? <Choice k="bezel" legend="Bezel" design={design} set={set} /> : <p className="border-t border-line py-5 text-sm text-muted">This case has its own bezel. Round cases offer seven.</p>}
                {hasInsert(design) && <Choice k="insert" legend="Bezel colour" design={design} set={set} swatch />}
              </>
            )}
            {tab === "dial" && (
              <>
                <Choice k="dial" legend="Colour" design={design} set={set} swatch />
                <Choice k="finish" legend="Finish" design={design} set={set} />
                <Choice k="indices" legend="Markers" design={design} set={set} />
                <Choice k="subdials" legend="Counters" design={design} set={set} />
                <Choice k="date" legend="Date" design={design} set={set} />
              </>
            )}
            {tab === "hands" && (
              <>
                <Choice k="hands" legend="Shape" design={design} set={set} />
                <Choice k="handTone" legend="Hour and minute hands" design={design} set={set} swatch />
                <Choice k="accent" legend="Seconds hand" design={design} set={set} swatch />
              </>
            )}
            {tab === "strap" && (
              <>
                <Choice k="strap" legend="Type" design={design} set={set} />
                {hasStrapTone(design) ? <Choice k="strapTone" legend="Colour" design={design} set={set} swatch /> : <p className="border-t border-line py-5 text-sm text-muted">Bracelets follow the metal of the case: {optionOf(design, "metal").label.toLowerCase()}.</p>}
              </>
            )}
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <div className="flex items-end gap-4">
              <label className="field min-w-0 grow">
                <span className="field-label">Name it</span>
                <input className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
              </label>
              <button type="button" onClick={save} className="btn btn-outline btn-sm shrink-0">
                Save
              </button>
            </div>
            <div className="mt-5 grid grid-cols-4 gap-2 text-xs">
              <Tool icon={Shuffle} label="Surprise me" onClick={() => change(surprise())} />
              <Tool icon={Undo2} label="Undo" onClick={undo} disabled={!past.length} />
              <Tool icon={Link2} label="Share link" onClick={share} />
              <Tool icon={Download} label="Picture" onClick={picture} disabled={!ready} />
            </div>
            <a href="#advisor" className="btn btn-primary btn-block mt-5">
              Send to an advisor
            </a>
          </div>
        </div>
      </section>

      <Matches design={shown} />
      {drafts.length > 0 && <Drafts drafts={drafts} onOpen={(d) => {
        change(decode(d.code));
        setName(d.name);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }} />}
      <Advisor design={design} name={title} link={link} />
    </>
  );
}

function Tabs({ tab, onChange }) {
  const refs = useRef({});
  const onKeyDown = (e) => {
    const i = TABS.findIndex((t) => t.key === tab);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = TABS[(to + TABS.length) % TABS.length].key;
    onChange(next);
    refs.current[next].focus();
  };
  return (
    <div role="tablist" aria-label="Parts of the watch" onKeyDown={onKeyDown} className="mt-8 flex justify-between border-b border-line">
      {TABS.map((t) => (
        <button
          key={t.key}
          ref={(el) => {
            refs.current[t.key] = el;
          }}
          id={`design-tab-${t.key}`}
          type="button"
          role="tab"
          aria-selected={tab === t.key}
          aria-controls="design-panel"
          tabIndex={tab === t.key ? 0 : -1}
          onClick={() => onChange(t.key)}
          className={`relative min-h-12 px-1 text-sm transition-colors ${tab === t.key ? "text-ivory" : "text-muted hover:text-ivory"}`}
        >
          {t.label}
          <span aria-hidden className={`absolute inset-x-0 -bottom-px h-px bg-gold transition-transform duration-500 ease-[var(--ease-lux)] ${tab === t.key ? "scale-x-100" : "scale-x-0"}`} />
        </button>
      ))}
    </div>
  );
}

function Swatch({ hex, hex2, on }) {
  return (
    <span
      aria-hidden
      className={`block size-8 shrink-0 rounded-full border outline outline-offset-[3px] transition-[outline-color] duration-200 ${on ? "outline-gold" : "outline-transparent"}`}
      style={{ borderColor: "rgb(237 233 223 / 0.22)", background: hex2 ? `linear-gradient(135deg, ${hex} 50%, ${hex2} 50%)` : (hex ?? "conic-gradient(#ede9df 0 50%, #858585 0)") }}
    />
  );
}

// One question, answered by radio buttons: swatches for colours, words for forms.
function Choice({ k, legend, design, set, swatch = false, text = (o) => o.label, now }) {
  const options = OPTIONS[k];
  return (
    <fieldset className="border-t border-line py-5 first:border-t-0 first:pt-0">
      <legend className="float-left text-sm text-ivory-dim">{legend}</legend>
      <p aria-hidden className="float-right text-sm text-ivory">
        {now ?? text(options[design[k]])}
      </p>
      <div className={`clear-both flex flex-wrap pt-3.5 ${swatch ? "-mx-1.5 gap-y-1" : "gap-2"}`}>
        {options.map((o, i) => (
          <label key={o.label} title={swatch ? o.label : undefined} className="relative">
            <input type="radio" name={`design-${k}`} checked={design[k] === i} onChange={() => set(k, i)} className="peer absolute inset-0 size-full cursor-pointer opacity-0" />
            {swatch ? (
              <span className="grid size-11 place-items-center rounded-full peer-focus-visible:outline peer-focus-visible:outline-ivory">
                <Swatch hex={o.hex} hex2={o.hex2} on={design[k] === i} />
                <span className="sr-only">{o.label}</span>
              </span>
            ) : (
              <span className="flex min-h-11 items-center border border-line px-3.5 text-sm text-ivory-dim transition-colors peer-checked:border-gold peer-checked:text-ivory peer-hover:text-ivory peer-focus-visible:outline peer-focus-visible:outline-ivory">{text(o)}</span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Tool({ icon: Icon, label, ...props }) {
  return (
    <button type="button" {...props} className="flex min-h-16 flex-col items-center justify-center gap-2 border border-line text-ivory-dim transition-colors enabled:hover:border-ivory enabled:hover:text-ivory disabled:opacity-40">
      <Icon className="size-4" strokeWidth={1.5} aria-hidden />
      {label}
    </button>
  );
}

function Matches({ design }) {
  const box = useRef(null);
  const { seen } = useInView(box, { rootMargin: "600px" });
  const [looks, setLooks] = useState(null);
  useEffect(() => {
    if (!seen) return;
    const abort = new AbortController();
    fetch("/api/looks", { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then(setLooks)
      .catch(() => {});
    return () => abort.abort();
  }, [seen]);
  const closest = useMemo(
    () =>
      (looks ?? [])
        .map((l) => [distance(design, l), l])
        .sort((a, b) => a[0] - b[0])
        .slice(0, 4)
        .map(([, l]) => l),
    [looks, design],
  );
  return (
    <section ref={box} aria-labelledby="closest" className="border-t border-line py-24 lg:py-32">
      <div className="shell">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 id="closest" className="display display-md lg:col-span-6">
            Closest in the boutique
          </h2>
          <p className="max-w-md text-ivory-dim lg:col-span-5 lg:col-start-8">Your design is a drawing, not a product. These are real references that come nearest to it in shape, colour and character. The list follows every change you make.</p>
        </div>
        <ul className="mt-14 grid min-h-[22rem] grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4 lg:gap-x-8" aria-live="polite">
          {looks === null
            ? [0, 1, 2, 3].map((i) => <li key={i} className="skeleton aspect-[4/5]" />)
            : closest.map((w) => (
                <li key={w.slug} className="animate-fade-up">
                  <WarmLink href={`/watches/${w.slug}`} className="group block">
                    <span className="relative block aspect-[4/5] bg-surface">
                      <Image src={w.mainImage} alt="" fill sizes="(min-width: 1024px) 22vw, 45vw" className="object-contain" />
                    </span>
                    <span className="mt-4 block text-xs text-muted">{w.brand}</span>
                    <span className="mt-1 block font-display text-xl leading-tight group-hover:text-gold-soft">{w.name}</span>
                    <span className="num mt-1.5 block text-xs text-ivory-dim">{formatPrice(w.priceCents, w.currency)}</span>
                  </WarmLink>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}

function Drafts({ drafts, onOpen }) {
  return (
    <section aria-labelledby="drafts" className="border-t border-line py-20">
      <div className="shell">
        <h2 id="drafts" className="display display-sm">
          Saved designs
        </h2>
        <p className="mt-3 text-sm text-muted">Kept in this browser only.</p>
        <ul className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
          {drafts.map((d) => (
            <li key={d.id} className="relative">
              <button type="button" onClick={() => onOpen(d)} className="group block w-full text-left">
                {d.thumb?.startsWith("data:image/") ? (
                  // A data URL made in this browser: nothing for the image optimizer to do.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={d.thumb} alt="" width={200} height={200} className="aspect-square w-full bg-surface object-cover" />
                ) : (
                  <span className="block aspect-square bg-surface" />
                )}
                <span className="mt-3 block truncate pr-10 text-sm group-hover:text-gold-soft">{d.name}</span>
              </button>
              <button type="button" onClick={() => removeDraft(d.id)} aria-label={`Delete ${d.name}`} className="absolute -bottom-3 right-0 grid size-11 place-items-center text-muted hover:text-ivory">
                <Trash2 className="size-4" strokeWidth={1.4} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Advisor({ design, name, link }) {
  const [state, setState] = useState({ status: "idle", fields: {}, error: null });
  const rows = describe(design);
  async function onSubmit(e) {
    e.preventDefault();
    const { note, ...who } = Object.fromEntries(new FormData(e.currentTarget));
    setState({ status: "sending", fields: {}, error: null });
    const message = [`${name}`, ...rows.map(([k, v]) => `${k}: ${v}`), "", `Open the design: ${link()}`, ...(note.trim() ? ["", note.trim()] : [])].join("\n");
    const res = await postJson("/api/contact", { ...who, subject: `A watch designed online: ${name}`, message });
    setState(res.ok ? { status: "sent", fields: {}, error: null } : { status: "idle", fields: res.fields ?? {}, error: res.error });
  }
  return (
    <section id="advisor" aria-labelledby="advisor-title" className="border-t border-line bg-ink py-24 lg:py-32">
      <div className="shell grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="advisor-title" className="display display-md text-balance">
            Show it to an advisor
          </h2>
          <p className="mt-6 max-w-md text-ivory-dim">We don’t build watches to order. An advisor will read your design as a description of your taste, and answer with watches you can really wear.</p>
          <dl className="mt-10 max-w-lg text-sm">
            <div className="border-t border-line py-3.5 font-display text-2xl">{name}</div>
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 border-t border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          {state.status === "sent" ? (
            <div role="status" className="border-t border-gold pt-8">
              <p className="display display-sm">Your design is with the concierge.</p>
              <p className="mt-4 text-ivory-dim">An advisor will reply by email within one business day.</p>
              <button type="button" className="link link-static mt-8 text-sm" onClick={() => setState({ status: "idle", fields: {}, error: null })}>
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="grid gap-8">
              <Field label="Name" name="name" autoComplete="name" required maxLength={120} error={state.fields.name} />
              <Field label="Email" name="email" type="email" autoComplete="email" required maxLength={254} error={state.fields.email} />
              <Field label="A note" name="note" as="textarea" rows={3} maxLength={1500} hint="How you would wear it, or a budget." error={state.fields.message} />
              <FormError message={state.error} />
              <button type="submit" className="btn btn-primary justify-self-start" disabled={state.status === "sending"}>
                {state.status === "sending" ? "Sending…" : "Send the design"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
