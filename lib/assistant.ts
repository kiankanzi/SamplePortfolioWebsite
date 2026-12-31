import type { Content, Locale } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/scroll";

/*
  The page's side of the chat assistant. Questions go to the site's own PHP endpoint,
  public/api/chat.php, which adds the rules, the company's facts and the earlier turns, and
  passes the question on with the API key. None of that is ever in the browser.
*/
export type Topic = keyof Content["chat"]["ask"];
/** What an answer turned out to be about, as told by the server. "none" is small talk. */
export type Subject = Topic | "other" | "none";

/** The questions offered on the welcome screen. */
export const OPENERS: Topic[] = ["services", "price", "process", "work"];

/** What to offer after an answer. */
export const NEXT: Record<Subject, Topic[]> = {
  services: ["price", "work"],
  price: ["time", "contact"],
  time: ["process", "contact"],
  process: ["price", "contact"],
  work: ["services", "price"],
  contact: ["price", "process"],
  other: ["services", "price"],
  none: ["services", "price"],
};

export type Fault = keyof Content["chat"]["faults"];
export class AnswerError extends Error {
  constructor(readonly fault: Fault) {
    super(fault);
  }
}

/** A random id for a conversation or a question: the server knows them by nothing else. */
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0")).join("");

type Ask = { conversation: string; request: string; message: string; lang: Locale };
type End = { topic: Subject; more: boolean };
type Line = { text?: string; done?: true; error?: string } & Partial<End>;

const faultOf = (code?: string): Fault => (code === "limit" || code === "busy" ? code : "down");

/** Longer than the server ever takes. Without an answer by then, the line is dead. */
const PATIENCE = 100_000;

/**
 * Asks a question and calls onText with each piece of the answer, a few words at a time so it
 * reads smoothly however it arrives. Resolves when the answer is complete; rejects with an
 * AnswerError when it is not, or when stopped through the signal.
 */
export async function answer(ask: Ask, signal: AbortSignal, onText: (part: string) => void): Promise<End> {
  const words: string[] = [];
  let end: End | undefined;
  let fault: AnswerError | undefined;

  const call = new AbortController();
  const stop = () => call.abort();
  signal.addEventListener("abort", stop, { once: true });
  const timer = setTimeout(stop, PATIENCE);

  const take = (line: Line) => {
    if (line.text) words.push(...line.text.split(/(?<=\s)(?=\S)/));
    if (line.done) end = { topic: line.topic && line.topic in NEXT ? line.topic : "other", more: line.more === true };
    if (line.error) fault = new AnswerError(faultOf(line.error));
  };

  const read = async () => {
    const res = await fetch("/api/chat.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ask),
      credentials: "omit",
      signal: call.signal,
    });
    if (!res.headers.get("content-type")?.startsWith("text/event-stream") || !res.body) {
      const refusal = (await res.json().catch(() => null)) as Line | null;
      throw new AnswerError(faultOf(refusal?.error));
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let rest = "";
    for (;;) {
      const { done, value } = await reader.read();
      rest += decoder.decode(value, { stream: !done });
      const lines = rest.split("\n");
      rest = lines.pop() ?? "";
      for (const line of lines) if (line.startsWith("data:")) take(JSON.parse(line.slice(5)) as Line);
      if (done) return;
    }
  };

  let open = true;
  void read()
    .catch((e: unknown) => {
      // Anything but a refusal by the server is the connection.
      fault ??= e instanceof AnswerError ? e : new AnswerError("net");
    })
    .finally(() => {
      open = false;
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
    });

  // Writes out what has arrived a few words at a time, more when a lot is waiting. The panel
  // fades each piece in, so few and larger pieces read as calmly as single words and cost less.
  while (open || words.length > 0) {
    if (signal.aborted) throw new AnswerError("net");
    if (words.length > 0) onText(words.splice(0, prefersReducedMotion() || document.hidden ? words.length : Math.max(2, Math.ceil(words.length / 11))).join(""));
    await new Promise((resolve) => setTimeout(resolve, 90));
  }
  if (signal.aborted || !end) throw fault ?? new AnswerError("net");
  return end;
}
