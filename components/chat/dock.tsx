"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import type { Act, Mood, Orb } from "@/components/chat/orb";
import { useT } from "@/components/i18n";
import { ASK_ASSISTANT } from "@/lib/ask-assistant";
import { onReady } from "@/lib/ready";

/*
  The chat launcher: the orb in the corner of every page. Only this small button ships with
  the page. The orb's shader loads when the browser is idle, and the panel when the visitor
  reaches for the button; until then (and without WebGL) the orb is drawn in CSS.
*/
const loadPanel = () => import("@/components/chat/panel").then((m) => m.ChatPanel);
const ChatPanel = dynamic(loadPanel);

export function ChatDock() {
  const t = useT();
  const c = t.chat;
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const [unread, setUnread] = useState(false);
  const [hint, setHint] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const home = useRef<HTMLSpanElement>(null);
  const orb = useRef<Orb | null>(null);
  const slot = useRef<HTMLElement | null>(null);
  const refocus = useRef(false);
  const from = useRef<HTMLElement | null>(null);

  // Moving to another page closes the panel, as it does the menu; the conversation is kept.
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // There is one orb. Whoever shows it asks for it here; null sends it home.
  const placeOrb = useCallback((el: HTMLElement | null) => {
    slot.current = el ?? home.current;
    if (slot.current) orb.current?.moveTo(slot.current);
  }, []);
  const setMood = useCallback((mood: Mood, act?: Act) => orb.current?.setMood(mood, act), []);

  useEffect(() => {
    let gone = false;
    let idle = 0;
    const build = async () => {
      const { createOrb } = await import("@/components/chat/orb");
      if (gone) return;
      orb.current = createOrb();
      placeOrb(slot.current);
    };
    const waiting = onReady(() => {
      idle = typeof requestIdleCallback === "function" ? requestIdleCallback(build, { timeout: 2500 }) : window.setTimeout(build, 600);
    });
    return () => {
      gone = true;
      waiting();
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idle);
      else clearTimeout(idle);
      orb.current?.dispose();
      orb.current = null;
    };
  }, [placeOrb]);

  // Once per visit, on wide screens, the launcher says what it is for.
  useEffect(() => {
    if (!window.matchMedia("(min-width: 64rem)").matches) return;
    let show = 0;
    let hide = 0;
    const waiting = onReady(() => {
      show = window.setTimeout(() => {
        try {
          if (sessionStorage.getItem("chat-hint")) return;
          sessionStorage.setItem("chat-hint", "1");
        } catch {
          return;
        }
        setHint(true);
        orb.current?.play("hop");
        hide = window.setTimeout(() => setHint(false), 7000);
      }, 3000);
    });
    return () => {
      waiting();
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  const show = () => {
    setHint(false);
    setUnread(false);
    // A transition: the launcher stays as it is until the panel's code has arrived.
    startTransition(() => {
      setOpened(true);
      setOpen(true);
    });
  };
  // A link in the page can open the chat too ("Ask the Ravand assistant").
  useEffect(() => {
    const ask = () => {
      from.current = document.activeElement as HTMLElement | null;
      show();
    };
    window.addEventListener(ASK_ASSISTANT, ask);
    return () => window.removeEventListener(ASK_ASSISTANT, ask);
  }, []);
  const close = () => {
    refocus.current = true;
    setOpen(false);
  };
  // Focus returns to what opened the chat, unless a link has taken the visitor elsewhere.
  useEffect(() => {
    if (open) return;
    if (refocus.current) (from.current ?? launcher.current)?.focus({ preventScroll: true });
    from.current = null;
    refocus.current = false;
  }, [open]);
  const onUnread = useCallback(() => {
    setUnread(true);
    orb.current?.play("hop");
  }, []);

  return (
    <div className="chat-dock" data-open={open}>
      <button
        ref={launcher}
        type="button"
        className="chat-launch enter"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={unread ? `${c.open} (${c.unread})` : c.open}
        inert={open}
        onPointerEnter={(e) => {
          void loadPanel();
          if (e.pointerType === "mouse") orb.current?.play("hop");
        }}
        onFocus={loadPanel}
        onClick={show}
      >
        <span ref={home} aria-hidden="true" className="orb-slot" />
        {unread && <span aria-hidden="true" className="chat-unread" />}
        <span aria-hidden="true" className="chat-hint lg" data-show={hint}>
          {c.hint}
        </span>
      </button>
      {opened && (
        <ChatPanel open={open} onClose={close} onLeave={() => setOpen(false)} onUnread={onUnread} placeOrb={placeOrb} setMood={setMood} />
      )}
    </div>
  );
}
