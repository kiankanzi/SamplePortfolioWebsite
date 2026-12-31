"use client";

import { askAssistant } from "@/lib/ask-assistant";

/* Opens the chat from inside a page; the launcher (components/chat/dock.tsx) does the rest. */
export function AskAssistant({ children, className }: { children: string; className?: string }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={askAssistant} className={className}>
      {children}
    </button>
  );
}
