"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import type { Mood } from "@/components/chat/orb";
import { useHref, useT } from "@/components/i18n";
import { AnswerError, NEXT, OPENERS, answer, newId, type Fault, type Subject, type Topic } from "@/lib/assistant";
import { stripLocale } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/scroll";

type Turn = {
  /** Also names the question to the server, which never answers the same one twice. */
  id: string;
  question: string;
  subject: Subject;
  text: string;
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
  form: "M4 16h12M5 12.5 13.5 4l2.5 2.5L7.5 15 4.5 15.5z",
  mail: "M3 5.5h14v9H3zM3.5 6l6.5 5 6.5-5",
  chat: "M3.5 10 16.5 4.5 14 16l-4.5-3.5L8 15.5 7.5 11z",
};

/* On small screens the panel covers the page (see .chat-frame in globals.css). */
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
  setMood: (mood: Mood) => void;
}) {
  const t = useT();
  const c = t.chat;
  const href = useHref();
  const page = stripLocale(usePathname());
  const online = useSyncExternalStore(watchLine, () => navigator.onLine, () => true);
  const covers = useSyncExternalStore(watchSize, () => window.matchMedia(COVERS).matches, () => false);

  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [short, setShort] = useState(false);
  const [away, setAway] = useState(false);
  const last = turns.at(-1);
  const busy = turns.some((turn) => turn.state === "waiting" || turn.state === "writing");
  const compact = turns.length > 0 || short;

  const frame = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const talk = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const bigSlot = useRef<HTMLSpanElement>(null);
  const smallSlot = useRef<HTMLSpanElement>(null);
  const running = useRef<AbortController | null>(null);
  const isOpen = useRef(open);
  const follow = useRef(true);
  const conversation = useRef("");

  const measure = () => {
    const el = body.current;
    if (el) setAway(el.scrollHeight - el.scrollTop - el.clientHeight > 56);
  };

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

  // Without room for the welcome orb, it moves to the header. The button to the end of the
  // conversation shows while there is more below, whether from scrolling or a long answer.
  useEffect(() => {
    if (!frame.current || !talk.current) return;
    const ro = new ResizeObserver(() => {
      if (frame.current) setShort(frame.current.clientHeight < 560);
      measure();
    });
    ro.observe(frame.current);
    ro.observe(talk.current);
    return () => ro.disconnect();
  }, []);

  // Stop writing when the visitor leaves the site's language or the page goes away.
  useEffect(() => () => running.current?.abort(), []);

  // The field grows with its text, up to a few lines.
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 136)}px`;
  }, [draft]);

  // Keep the newest answer in view, but never push its question off the top.
  useLayoutEffect(() => {
    const el = body.current;
    if (!el || !follow.current || !last) return;
    const question = el.querySelector<HTMLElement>("[data-turn]:last-of-type");
    const end = el.scrollHeight - el.clientHeight;
    const top = Math.min(end, question ? question.offsetTop - 12 : end);
    el.scrollTo({ top, behavior: last.state === "waiting" && !prefersReducedMotion() ? "smooth" : "instant" });
  }, [last]);

  const letGo = () => {
    follow.current = false;
  };

  async function run(id: string, question: string) {
    const control = new AbortController();
    running.current = control;
    follow.current = true;
    const patch = (change: Partial<Turn>) => setTurns((list) => list.map((turn) => (turn.id === id ? { ...turn, ...change } : turn)));
    patch({ state: "waiting", text: "", fault: undefined });
    conversation.current ||= newId();
    setMood("think");
    let text = "";
    try {
      const request = { conversation: conversation.current, request: id, message: question, lang: t.locale };
      const { topic, more } = await answer(request, control.signal, (part) => {
        if (!text) setMood("speak");
        text += part;
        patch({ state: "writing", text });
      });
      patch({ state: "done", subject: topic, more });
      if (!isOpen.current) onUnread();
    } catch (e) {
      patch(control.signal.aborted ? { state: "stopped" } : { state: "failed", fault: e instanceof AnswerError ? e.fault : "net" });
    } finally {
      if (running.current === control) {
        running.current = null;
        setMood("idle");
      }
    }
  }

  function ask(question: string) {
    // running is checked as well, so that two quick taps send one question.
    if (!question || busy || running.current) return;
    const id = newId();
    setTurns((list) => [...list, { id, question, subject: "other", text: "", state: "waiting" }]);
    setDraft("");
    focusField();
    void run(id, question);
  }

  function reset() {
    running.current?.abort();
    running.current = null;
    conversation.current = "";
    setMood("idle");
    setTurns([]);
    focusField();
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(draft.trim());
  };

  const formHref = page === "/" ? "#contact" : href("/#contact");
  const telegram = t.socials.find((s) => s.href.includes("t.me"));
  const options = (topics: Topic[], className: string) =>
    topics.map((topic) => (
      <li key={topic}>
        <button type="button" className={className} onClick={() => ask(c.ask[topic])}>
          <span>{c.ask[topic]}</span>
          {className === "chat-opener" && <span aria-hidden="true">{t.arrow}</span>}
        </button>
      </li>
    ));

  /* What an answer shows under its text, all of it taken from the site's own content. */
  const extra = (subject: Subject) => {
    if (subject === "none") return null;
    if (subject === "services")
      return (
        <dl className="chat-card">
          {t.plan.types.map((line, i) => (
            <div key={line}>
              <dt>{t.form.types[i]}</dt>
              <dd>{line}</dd>
            </div>
          ))}
        </dl>
      );
    if (subject === "process")
      return (
        <ol className="chat-card chat-steps">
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
                  {/* A static export has no image optimizer; the small size is made ahead of time. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/work/${project.slug}-720.webp`} width={720} height={450} alt="" loading="lazy" decoding="async" />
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
    return (
      <ul className="chat-ways">
        <li>
          <Link href={formHref} onClick={onLeave}>
            <Icon d={icons.form} />
            {c.start}
          </Link>
        </li>
        {(subject === "contact" || subject === "other") && (
          <>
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
          </>
        )}
      </ul>
    );
  };

  return (
    <>
      <div aria-hidden="true" className="chat-scrim" onClick={onClose} />
      <div
        ref={frame}
        role="dialog"
        aria-modal={covers || undefined}
        aria-labelledby="chat-name"
        tabIndex={-1}
        inert={!open}
        data-compact={compact}
        className="chat-frame"
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
        }}
      >
        <div className="chat-sheet lg lg-strong">
          <header className="chat-head">
            <div className="chat-title">
              <h2 id="chat-name">{c.name}</h2>
              <p data-offline={!online || undefined}>{online ? c.role : c.offline}</p>
            </div>
            {turns.length > 0 && (
              <button type="button" className="chat-icon" onClick={reset} aria-label={c.reset} title={c.reset}>
                <Icon d={icons.reset} />
              </button>
            )}
            <button type="button" className="chat-icon" onClick={onClose} aria-label={c.close} title={c.close}>
              <Icon d={icons.close} />
            </button>
          </header>

          <div ref={body} className="chat-body" data-lenis-prevent="" onScroll={measure} onWheel={letGo} onTouchMove={letGo}>
            <div ref={talk} className="chat-talk">
              {turns.length === 0 ? (
                <div className="chat-welcome">
                  <p className="chat-hello">{c.hello}</p>
                  <p className="text-sm text-muted">{c.intro}</p>
                  <ul className="chat-openers">{options(OPENERS, "chat-opener")}</ul>
                </div>
              ) : (
                turns.map((turn) => (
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
                      turn.text && (
                        <p className="chat-answer" dir="auto">
                          {turn.text}
                        </p>
                      )
                    )}
                    {turn.state === "stopped" && <p className="text-xs text-muted">{c.stopped}</p>}
                    {turn.state === "failed" && (
                      <div role="alert" className="chat-failed">
                        <p>{c.faults[turn.fault ?? "net"]}</p>
                        <button type="button" className="chat-chip" disabled={busy} onClick={() => running.current || run(turn.id, turn.question)}>
                          {c.retry}
                        </button>
                      </div>
                    )}
                    {turn.state === "failed" && turn.fault === "down" && <div className="chat-extra">{extra("contact")}</div>}
                    {turn.state === "done" && (
                      <div className="chat-extra">
                        {extra(turn.subject)}
                        {turn === last && (
                          <ul className="chat-next">
                            {turn.more && (
                              <li>
                                <button type="button" className="chat-chip" onClick={() => ask(c.more)}>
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
                ))
              )}
            </div>
          </div>

          <div className="chat-foot">
            <button
              type="button"
              className="chat-latest"
              data-show={away && turns.length > 0}
              aria-label={c.latest}
              onClick={() => body.current?.scrollTo({ top: body.current.scrollHeight, behavior: prefersReducedMotion() ? "instant" : "smooth" })}
            >
              <Icon d={icons.down} />
            </button>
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
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
                }}
              />
              {busy ? (
                <button
                  key="stop"
                  type="button"
                  className="chat-send"
                  aria-label={c.stop}
                  title={c.stop}
                  onClick={() => {
                    running.current?.abort();
                    focusField();
                  }}
                >
                  <span aria-hidden="true" className="size-3 rounded-[3px] bg-current" />
                </button>
              ) : (
                <button key="send" type="submit" className="chat-send" aria-label={c.send} title={c.send} disabled={!draft.trim()}>
                  <Icon d={icons.up} />
                </button>
              )}
            </form>
            <p className="chat-note">{c.note}</p>
          </div>
        </div>

        <span ref={bigSlot} aria-hidden="true" className="orb-slot chat-orb-big" />
        <span ref={smallSlot} aria-hidden="true" className="orb-slot chat-orb-small" />

        {/* Screen readers hear each answer once, when it is complete. */}
        <p className="sr-only" role="status">
          {last?.state === "done" ? last.text : ""}
        </p>
      </div>
    </>
  );
}
