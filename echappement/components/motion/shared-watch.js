"use client";

import { ViewTransition, useSyncExternalStore } from "react";

const never = () => () => {};

/*
  The same watch on two pages: its picture travels from the card to the product page.
  The pairing is switched on after hydration. In the server's HTML it would make React play a
  transition when the streamed list arrives, freezing the opening of the page for a moment.
*/
export function SharedWatch({ slug, children }) {
  const live = useSyncExternalStore(never, () => true, () => false);
  return (
    <ViewTransition name={live ? `watch-${slug}` : undefined} share={live ? "watch-morph" : "none"} default="none">
      {children}
    </ViewTransition>
  );
}
