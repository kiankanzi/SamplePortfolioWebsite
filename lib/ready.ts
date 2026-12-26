"use client";

/*
  The page is "ready" once the preloader has lifted (html.is-ready) and no page
  transition is covering it (no html.pt-active). First-screen effects wait for it.
*/
export function isReady() {
  const c = document.documentElement.classList;
  return c.contains("is-ready") && !c.contains("pt-active");
}

export function onReady(cb: () => void): () => void {
  if (isReady()) {
    cb();
    return () => {};
  }
  const mo = new MutationObserver(() => {
    if (isReady()) {
      mo.disconnect();
      cb();
    }
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}

/* Inline script for <head>: runs before first paint (theme, JS flag, first-load render
   skipping (see <RenderAhead>), the lite tier for phones and tablets (see lib/lite.ts),
   preloader skip, and html.festive from 1 December to 6 January (see <Festive>)). */
export const headScript = `(function(){var d=document.documentElement,c=d.classList;c.add('js','cv-init');if(window.matchMedia&&matchMedia('(max-width: 48rem), (hover: none) and (pointer: coarse)').matches)c.add('fx-lite');var n=new Date();if(n.getMonth()===11||(n.getMonth()===0&&n.getDate()<7))c.add('festive');var th='dark';try{th=localStorage.getItem('theme')==='light'?'light':'dark'}catch(e){}d.dataset.theme=th;var skip=false;try{skip=!!sessionStorage.getItem('pv');sessionStorage.setItem('pv','1')}catch(e){skip=true}if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)skip=true;if(skip)c.add('pv-seen','is-ready');setTimeout(function(){c.add('is-ready')},4500)})();`;
