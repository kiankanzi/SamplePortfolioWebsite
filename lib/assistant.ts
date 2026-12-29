import type { Content } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/scroll";

/*
  Where the assistant's answers come from. For now they are the prepared ones in
  lib/content.ts, matched by a few keywords; nothing leaves the browser.

  To connect a real model later, only answer() changes: send the question to the site's own
  server endpoint and yield the text as it streams back. The API key belongs on that server,
  never in this file: everything here is sent to the visitor's browser.
*/
export type Topic = keyof Content["chat"]["ask"];
export type Subject = Topic | "other";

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
};

/* Checked in this order, on text without half-spaces. */
const WORDS: [Topic, RegExp][] = [
  ["time", /زمان|مدت|طول|چند (روز|هفته|ماه)|how long|time(line|frame)|deadline|weeks?\b/i],
  ["price", /قیمت|هزینه|تعرفه|بودجه|چقدر|price|pricing|cost|budget|how much|quote/i],
  ["contact", /تماس|شماره|تلفن|ایمیل|صحبت|مشاوره|contact|call|phone|email|talk|speak/i],
  ["process", /مراحل|مرحله|همکاری|روش کار|process|steps|stages|how do you work/i],
  ["work", /نمونه|کارهای|مشتری|portfolio|examples|your work|projects|clients/i],
  ["services", /خدمات|فروشگاه|لندینگ|شرکتی|داشبورد|می ?سازید|services?|store|shop|landing|dashboard|build/i],
];

export function subjectOf(question: string): Subject {
  const plain = question.replaceAll("\u200c", "");
  return WORDS.find(([, words]) => words.test(plain))?.[0] ?? "other";
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(id);
      reject(new Error("stopped"));
    };
    const id = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, ms);
    if (signal.aborted) stop();
    else signal.addEventListener("abort", stop, { once: true });
  });

/** Yields the answer piece by piece. Throws when it cannot be delivered or is stopped. */
export async function* answer(subject: Subject, t: Content, signal: AbortSignal): AsyncGenerator<string> {
  await wait(900, signal);
  if (!navigator.onLine) throw new Error("offline");
  const text = t.chat.answers[subject];
  if (prefersReducedMotion()) {
    yield text;
    return;
  }
  for (const word of text.split(/(?<= )/)) {
    yield word;
    await wait(42, signal);
  }
}
