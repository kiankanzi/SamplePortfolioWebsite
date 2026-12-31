"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent, type PointerEvent } from "react";
import type { Act, Mood } from "@/components/chat/orb";
import { useHref, useT } from "@/components/i18n";
import { AnswerError, NEXT, OPENERS, answer, newId, type Fault, type Subject, type Topic } from "@/lib/assistant";
import { stripLocale } from "@/lib/content";
import { ease } from "@/lib/lite";
import { prefersReducedMotion } from "@/lib/scroll";

type Turn = {
  /** Also names the question to the server, which never answers the same one twice. */
  id: string;
  question: string;
  subject: Subject;
  /** The answer in the pieces it arrived in, so that each can fade in. */
  parts: string[];
  /** The answer was too long for one go. */
  more?: boolean;
  fault?: Fault;
  state: "waiting" | "writing" | "done" | "stopped" | "failed";
};

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const icons = {
  close: "M5 5l10 10M15 5 5 15",
  reset: "M4 10a6 6 0 1 0 2-4.5M4 3.5v3.2h3.2",
  up: "M10 16V4M5 9l5-5 5 5",
  down: "M10 4v12M5 11l5 5 5-5",
  mail: "M3 5.5h14v9H3zM3.5 6l6.5 5 6.5-5",
  chat: "M3.5 10 16.5 4.5 14 16l-4.5-3.5L8 15.5 7.5 11z",
};

/* On small screens the panel is a sheet that covers the page (see .chat-frame in globals.css). */
const COVERS = "(max-width: 40rem), (max-height: 30rem)";
const watch = (event: string[], target: () => EventTarget) => (cb: () => void) => {
  const el = target();
  for (const e of event) el.addEventListener(e, cb);
  return () => {
    for (const e of event) el.removeEventListener(e, cb);
  };
};
const watchLine = watch(["online", "offline"], () => window);
const watchSize = watch(["change"], () => window.matchMedia(COVERS));

/* The newest pieces fade in; the ones before them are plain text again. */
const FRESH = 6;
function Words({ parts }: { parts: string[] }) {
  const old = Math.max(0, parts.length - FRESH);
  return (
    <>
      {parts.slice(0, old).join("")}
      {parts.slice(old).map((part, i) => (
        <span key={old + i}>{part}</span>
      ))}
    </>
  );
}

/* What an answer shows under its text, all of it taken from the site's own content. */
function Extra({ subject, onLeave }: { subject: Subject; onLeave: () => void }) {
  const t = useT();
  const c = t.chat;
  const href = useHref();
  const page = stripLocale(usePathname());
  if (subject === "none") return null;
  if (subject === "services")
    return (
      <dl className="chat-list">
        {c.services.map((line, i) => (
          <div key={line}>
            <dt>{t.form.types[i]}</dt>
            <dd>{line}</dd>
          </div>
        ))}
      </dl>
    );
  if (subject === "process")
    return (
      <ol className="chat-list chat-steps">
        {t.approach.steps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    );
  if (subject === "work")
    return (
      <>
        <ul className="chat-work" data-lenis-prevent="">
          {t.work.projects.slice(0, 4).map((project) => (
            <li key={project.slug}>
              <a href={project.url} target="_blank" rel="noreferrer">
                <span className="chat-shot">
                  {/* A static export has no image optimizer; the small size is made ahead of time. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/work/${project.slug}-720.webp`} width={720} height={450} alt="" loading="lazy" decoding="async" />
                </span>
                <strong>{project.title.trim()}</strong>
                <span className="sr-only"> ({t.ui.newTab})</span>
              </a>
            </li>
          ))}
        </ul>
        <Link href={href("/projects")} className="chat-link" onClick={onLeave}>
          {t.work.all}
        </Link>
      </>
    );
  const telegram = t.socials.find((s) => s.href.includes("t.me"));
  return (
    <div className="chat-ways">
      <Link href={page === "/" ? "#contact" : href("/#contact")} className="chat-start" onClick={onLeave}>
        {c.start}
        <span aria-hidden="true">{t.arrow}</span>
      </Link>
      {(subject === "contact" || subject === "other") && (
        <ul>
          <li>
            <a href={`mailto:${t.site.email}`}>
              <Icon d={icons.mail} />
              {c.email}
              <bdi>{t.site.email}</bdi>
            </a>
          </li>
          {telegram && (
            <li>
              <a href={telegram.href} target="_blank" rel="noreferrer">
                <Icon d={icons.chat} />
                {telegram.label}
                <span className="sr-only"> ({t.ui.newTab})</span>
              </a>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/*
  The chat panel. It stays mounted once opened, so the conversation survives closing it and
  moving between pages. Each turn is a question and its answer; answer() in lib/assistant.ts
  gets the text from the site's PHP endpoint.
*/
export function ChatPanel({
  open,
  onClose,
  onLeave,
  onUnread,
  placeOrb,
  setMood,
}: {
  open: boolean;
  /** Closed by the visitor. */
  onClose: () => void;
  /** Closed because a link in the panel leads elsewhere on the site. */
  onLeave: () => void;
  onUnread: () => void;
  placeOrb: (slot: HTMLElement | null) => void;
  setMood: (mood: Mood, act?: Act) => void;
}) {
  const t = useT();
  const c = t.chat;
  const online = useSyncExternalStore(watchLine, () => navigator.onLine, () => true);
  const covers = useSyncExternalStore(watchSize, () => window.matchMedia(COVERS).matches, () => false);

  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [short, setShort] = useState(false);
  const [away, setAway] = useState(false);
  const last = turns.at(-1);
  const busy = turns.some((turn) => turn.state === "waiting" || turn.state === "writing");
  const talking = turns.length > 0;
  const compact = talking || short;
  const status = !online ? c.offline : busy ? c.waiting : c.role;

  const frame = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const talk = useRef<HTMLDivElement>(null);
  const welcome = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const bigSlot = useRef<HTMLSpanElement>(null);
  const smallSlot = useRef<HTMLSpanElement>(null);
  const running = useRef<AbortController | null>(null);
  const isOpen = useRef(open);
  /* What the view keeps to while an answer is written: its question, the end, or nothing. */
  const follow = useRef<"question" | "end" | null>("question");
  const conversation = useRef("");
  const clearing = useRef(false);
  const scrolling = useRef(0);
  /* Where the newest question was tapped or typed, so its bubble can set off from there. */
  const origin = useRef<DOMRect | null>(null);

  /* The end of the conversation. Not scrollHeight: a bubble on its way in stretches that. */
  const end = useCallback(() => {
    const el = body.current;
    if (!el || !talk.current) return 0;
    return Math.max(0, talk.current.offsetTop + talk.current.offsetHeight - el.clientHeight);
  }, []);
  const measure = useCallback(() => {
    if (body.current) setAway(end() - body.current.scrollTop > 56);
  }, [end]);
  /* Glides there; each new piece of an answer sets a new goal on the way. Nothing is measured
     while it moves, and the visitor's own scrolling always wins. */
  const glide = useCallback((to: number) => {
    const el = body.current;
    if (!el) return;
    cancelAnimationFrame(scrolling.current);
    let at = el.scrollTop;
    if (Math.abs(to - at) < 1) return;
    if (prefersReducedMotion()) {
      el.scrollTop = to;
      return;
    }
    let before = 0;
    const tick = (now: number) => {
      if (!follow.current) return;
      at += (to - at) * ease(0.13, before ? Math.min(6, (now - before) / 16.7) : 1);
      before = now;
      const there = Math.abs(to - at) < 0.7;
      el.scrollTop = there ? to : at;
      if (!there) scrolling.current = requestAnimationFrame(tick);
    };
    scrolling.current = requestAnimationFrame(tick);
  }, []);

  // The orb: large on the welcome screen, in the header during a conversation, home when closed.
  useLayoutEffect(() => {
    placeOrb(open ? (compact ? smallSlot.current : bigSlot.current) : null);
  }, [open, compact, placeOrb]);

  // On touch screens the field is left alone, so the keyboard does not cover the panel.
  const focusField = () => {
    const el = window.matchMedia("(pointer: fine)").matches ? input.current : frame.current;
    el?.focus({ preventScroll: true });
  };

  useEffect(() => {
    isOpen.current = open;
    if (open) focusField();
  }, [open]);

  // Small screens: hold the page still behind the panel and fit it above the keyboard.
  useEffect(() => {
    const el = frame.current;
    if (!open || !covers || !el) return;
    const root = document.documentElement;
    const view = window.visualViewport;
    const fit = () => {
      if (!view) return;
      el.style.setProperty("--view-h", `${view.height}px`);
      el.style.setProperty("--view-top", `${view.offsetTop}px`);
    };
    fit();
    root.classList.add("chat-cover");
    window.__lenis?.stop();
    view?.addEventListener("resize", fit);
    view?.addEventListener("scroll", fit);
    return () => {
      root.classList.remove("chat-cover");
      window.__lenis?.start();
      view?.removeEventListener("resize", fit);
      view?.removeEventListener("scroll", fit);
    };
  }, [open, covers]);

  // The welcome screen's text stands at the bottom; the room above it is the logo's stage.
  // Without enough room the logo moves to the header. The button to the end of the
  // conversation shows while there is more below, whether from scrolling or a long answer.
  useLayoutEffect(() => {
    const el = frame.current;
    const text = welcome.current?.firstElementChild as HTMLElement | null;
    if (!el || !text || !talk.current) return;
    const fit = () => {
      const stage = (welcome.current?.offsetTop ?? 0) + (welcome.current?.clientHeight ?? 0) - text.offsetHeight;
      el.style.setProperty("--stage", `${Math.max(0, stage)}px`);
      setShort(stage < 150);
      measure();
    };
    fit();
    const ro = new ResizeObserver(fit);
    for (const part of [el, text, talk.current]) ro.observe(part);
    return () => ro.disconnect();
  }, [measure]);

  // Stop writing when the visitor leaves the site's language or the page goes away.
  useEffect(
    () => () => {
      running.current?.abort();
      cancelAnimationFrame(scrolling.current);
    },
    [],
  );

  // The field grows with its text, up to a few lines.
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    const from = el.offsetHeight;
    el.style.height = "auto";
    const to = Math.min(el.scrollHeight, 136);
    if (from && from !== to) {
      el.style.height = `${from}px`;
      void el.offsetHeight; // so that the change to the new height is a transition
    }
    el.style.height = `${to}px`;
  }, [draft]);

  // Keep the newest answer in view, but never push its question off the top.
  useLayoutEffect(() => {
    if (!last || !follow.current) return;
    const question = body.current?.querySelector<HTMLElement>("[data-turn]:last-of-type");
    glide(follow.current === "end" || !question ? end() : Math.min(end(), question.offsetTop - 12));
  }, [last, end, glide]);

  // A question travels from where it was asked to its place in the conversation.
  useLayoutEffect(() => {
    const from = origin.current;
    origin.current = null;
    const bubble = body.current?.querySelector<HTMLElement>("[data-turn]:last-of-type .chat-question");
    if (!from || !bubble || prefersReducedMotion()) return;
    const to = bubble.getBoundingClientRect();
    const x = from.width ? from.left + from.width / 2 - to.left - to.width / 2 : 0;
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    bubble.animate(
      [
        { transform: `translate(${x}px, ${y}px) scale(0.97)`, opacity: 0 },
        { opacity: 1, offset: 0.4 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [turns.length]);

  const letGo = () => {
    follow.current = null;
  };

  async function run(id: string, question: string) {
    const control = new AbortController();
    running.current = control;
    follow.current = "question";
    const patch = (change: Partial<Turn>) => setTurns((list) => list.map((turn) => (turn.id === id ? { ...turn, ...change } : turn)));
    patch({ state: "waiting", parts: [], fault: undefined });
    conversation.current ||= newId();
    setMood("think");
    let parts: string[] = [];
    let after: Act | undefined;
    try {
      const request = { conversation: conversation.current, request: id, message: question, lang: t.locale };
      const { topic, more } = await answer(request, control.signal, (part) => {
        if (parts.length === 0) setMood("speak");
        parts = [...parts, part];
        patch({ state: "writing", parts });
      });
      patch({ state: "done", subject: topic, more });
      after = "smile";
      if (!isOpen.current) onUnread();
    } catch (e) {
      if (!control.signal.aborted) after = "sorry";
      patch(control.signal.aborted ? { state: "stopped" } : { state: "failed", fault: e instanceof AnswerError ? e.fault : "net" });
    } finally {
      if (running.current === control) {
        running.current = null;
        setMood("idle", after);
      }
    }
  }

  /* from is what was pressed; a typed question sets off from the field. */
  function ask(question: string, from?: Element | null) {
    // running is checked as well, so that two quick taps send one question.
    if (!question || busy || running.current || clearing.current) return;
    const id = newId();
    const field = input.current?.getBoundingClientRect();
    origin.current = from?.getBoundingClientRect() ?? (field ? new DOMRect(0, field.top, 0, field.height) : null);
    setTurns((list) => [...list, { id, question, subject: "other", parts: [], state: "waiting" }]);
    setDraft("");
    focusField();
    void run(id, question);
  }

  function stop() {
    running.current?.abort();
    focusField();
  }

  // The conversation leaves first, then the welcome screen comes back.
  function reset() {
    if (clearing.current) return;
    running.current?.abort();
    running.current = null;
    conversation.current = "";
    setMood("idle");
    setAway(false);
    focusField();
    const clear = () => {
      clearing.current = false;
      setTurns([]);
    };
    if (prefersReducedMotion() || !talk.current) return clear();
    clearing.current = true;
    talk.current.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-0.5rem)" }], { duration: 140, easing: "ease-out" }).finished.then(clear, clear);
  }

  // Only the button submits the form: it sends, and while an answer is being written it stops that.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) stop();
    else ask(draft.trim());
  };

  /* Phones: the sheet can be pulled down by its header. It follows the finger, resists being
     pulled up, and closes on a flick or when pulled far enough. */
  const pull = useRef<{ from: number; y: number; at: number; speed: number; by: number } | null>(null);
  const shift = (by: number) => {
    if (frame.current) frame.current.style.translate = by ? `0 ${by}px` : "";
    if (scrim.current) scrim.current.style.opacity = by > 0 ? String(Math.max(0, 1 - by / (frame.current?.offsetHeight || 1))) : "";
  };
  const onPull = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (!covers || pull.current || !e.isPrimary || (e.target as Element).closest("button")) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      pull.current = { from: e.clientY, y: e.clientY, at: e.timeStamp, speed: 0, by: 0 };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = pull.current;
      if (!p || !e.isPrimary) return;
      p.speed = p.speed * 0.4 + ((e.clientY - p.y) / Math.max(1, e.timeStamp - p.at)) * 0.6;
      [p.y, p.at] = [e.clientY, e.timeStamp];
      const by = e.clientY - p.from;
      p.by = by > 0 ? by : -10 * Math.log1p(-by / 24);
      shift(p.by);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => letDown(e.timeStamp),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => letDown(e.timeStamp),
  };
  const letDown = (now: number) => {
    const p = pull.current;
    pull.current = null;
    if (!p || !p.by) return;
    if (now - p.at > 90) p.speed = 0; // held still before letting go
    // Left where it is, the sheet slides on from there; it goes back to its place when reopened.
    if (p.by > 140 || (p.by > 16 && p.speed > 0.45)) {
      if (scrim.current) scrim.current.style.opacity = "";
      return onClose();
    }
    shift(0);
    if (!prefersReducedMotion())
      frame.current?.animate([{ translate: `0 ${p.by}px` }, { translate: "0 0" }], { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  };
  useLayoutEffect(() => {
    if (open) shift(0);
  }, [open]);

  const options = (topics: Topic[], className: string) =>
    topics.map((topic) => (
      <li key={topic}>
        <button type="button" className={className} onClick={(e) => ask(c.ask[topic], e.currentTarget.firstElementChild)}>
          <span>{c.ask[topic]}</span>
          {className === "chat-opener" && <i aria-hidden="true">{t.arrow}</i>}
        </button>
      </li>
    ));

  return (
    <>
      <div ref={scrim} aria-hidden="true" className="chat-scrim" onClick={onClose} />
      <div
        ref={frame}
        role="dialog"
        aria-modal={covers || undefined}
        aria-labelledby="chat-name"
        tabIndex={-1}
        inert={!open}
        data-compact={compact}
        data-talking={talking}
        className="chat-frame"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
      >
        <div className="chat-sheet lg lg-strong">
          <span aria-hidden="true" className="chat-stage" />
          <header className="chat-head" {...onPull}>
            <div className="chat-title" data-show={compact || !online}>
              <h2 id="chat-name">{c.name}</h2>
              <p key={status} data-offline={!online || undefined}>
                {status}
              </p>
            </div>
            <button type="button" className="chat-icon chat-reset" inert={!talking} onClick={reset} aria-label={c.reset} title={c.reset}>
              <Icon d={icons.reset} />
            </button>
            <button type="button" className="chat-icon" onClick={onClose} aria-label={c.close} title={c.close}>
              <Icon d={icons.close} />
            </button>
          </header>

          <div className="chat-main">
            <div ref={welcome} className="chat-welcome" inert={talking} data-lenis-prevent="">
              <div>
                <p className="chat-hello">{c.hello}</p>
                <p className="chat-intro">{c.intro}</p>
                <ul className="chat-openers">{options(OPENERS, "chat-opener")}</ul>
              </div>
            </div>

            <div
              ref={body}
              className="chat-body"
              data-lenis-prevent=""
              onScroll={measure}
              onWheel={letGo}
              onTouchMove={letGo}
              onPointerDown={(e) => {
                if (e.target === e.currentTarget) letGo(); // the scroll bar
              }}
            >
              <div ref={talk} className="chat-talk">
                {turns.map((turn) => (
                  <section key={turn.id} data-turn="" className="chat-turn">
                    <p className="chat-question" dir="auto">
                      {turn.question}
                    </p>
                    {turn.state === "waiting" ? (
                      <p className="chat-waiting">
                        <i />
                        <i />
                        <i />
                        <span className="sr-only">{c.waiting}</span>
                      </p>
                    ) : (
                      turn.parts.length > 0 && (
                        <p className="chat-answer" dir="auto">
                          <Words parts={turn.parts} />
                        </p>
                      )
                    )}
                    {turn.state === "stopped" && <p className="chat-stopped">{c.stopped}</p>}
                    {turn.state === "failed" && (
                      <div role="alert" className="chat-failed">
                        <p>{c.faults[turn.fault ?? "net"]}</p>
                        <button type="button" className="chat-chip" disabled={busy} onClick={() => running.current || run(turn.id, turn.question)}>
                          {c.retry}
                        </button>
                      </div>
                    )}
                    {turn.state === "failed" && turn.fault === "down" && (
                      <div className="chat-extra">
                        <Extra subject="contact" onLeave={onLeave} />
                      </div>
                    )}
                    {turn.state === "done" && (
                      <div className="chat-extra">
                        <Extra subject={turn.subject} onLeave={onLeave} />
                        {turn === last && (
                          <ul className="chat-next">
                            {turn.more && (
                              <li>
                                <button type="button" className="chat-chip" onClick={(e) => ask(c.more, e.currentTarget)}>
                                  {c.more}
                                </button>
                              </li>
                            )}
                            {options(NEXT[turn.subject], "chat-chip")}
                          </ul>
                        )}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="chat-latest"
              data-show={away && talking}
              aria-label={c.latest}
              onClick={() => {
                follow.current = "end";
                glide(end());
              }}
            >
              <Icon d={icons.down} />
            </button>
          </div>

          <div className="chat-foot">
            <form className="chat-field" onSubmit={submit}>
              <textarea
                ref={input}
                rows={1}
                value={draft}
                maxLength={600}
                dir={draft ? "auto" : undefined}
                enterKeyHint="send"
                aria-label={c.placeholder}
                placeholder={c.placeholder}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (!busy) setMood(e.target.value ? "listen" : "idle");
                }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  ask(draft.trim());
                }}
              />
              {/* One button for both, so that its icon can change from the arrow to the square. */}
              <button
                type="submit"
                className="chat-send"
                data-busy={busy}
                aria-label={busy ? c.stop : c.send}
                title={busy ? c.stop : c.send}
                disabled={!busy && !draft.trim()}
              >
                <Icon d={icons.up} />
                <span aria-hidden="true" />
              </button>
            </form>
            <p className="chat-note">{c.note}</p>
          </div>
        </div>

        <span ref={bigSlot} aria-hidden="true" className="orb-slot chat-orb-big" />
        <span ref={smallSlot} aria-hidden="true" className="orb-slot chat-orb-small" />

        {/* Screen readers hear each answer once, when it is complete. */}
        <p className="sr-only" role="status">
          {last?.state === "done" ? last.parts.join("") : ""}
        </p>
      </div>
    </>
  );
}
