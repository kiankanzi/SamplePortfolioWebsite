import { ViewTransition } from "react";

/*
  Route changes: the old page steps back quickly, the new one arrives. Rendered from the
  template.js files, which remount on navigation. Browsers without View Transitions simply
  swap pages. See "Route transitions" in styles/motion.css.
*/
export function PageTransition({ children }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}

// The same watch on two pages: its picture travels from the card to the product page.
export function SharedWatch({ slug, children }) {
  return (
    <ViewTransition name={`watch-${slug}`} share="watch-morph" default="none">
      {children}
    </ViewTransition>
  );
}
