/*
  Plays the first-visit preloader (components/preloader.tsx). It is written into the page itself
  and runs with the first paint, before the site's scripts have arrived, so it is plain browser
  JavaScript without imports. Kept short: the loader is a brand moment, not a wait (about 1.6 s
  from start to lift). The function stays on window for the copy of the loader that React makes
  when the language changes.
*/
declare global {
  interface Window {
    playPreloader?: () => void;
  }
}

export const preloaderScript = `(window.playPreloader = function () {
  var root = document.documentElement;
  var el = document.getElementById("preloader");
  if (!el) return;
  el.dataset.played = "";
  // The loader hides itself rather than leaving the page: React owns this element, and
  // removing it behind React's back breaks the next render of the layout (a language switch).
  if (root.classList.contains("pv-seen")) {
    el.hidden = true;
    return;
  }
  var mark = el.querySelector(".pv-mark");
  var num = el.querySelector(".pv-num");
  var DURATION = 1000;
  var start = 0;
  root.style.overflow = "hidden";

  // Steps of a loader that has left the page are dropped; its replacement plays its own.
  function later(fn, ms) {
    setTimeout(function () { if (el.isConnected) fn(); }, ms);
  }

  function tick(now) {
    if (!el.isConnected) return;
    var t = Math.min(1, Math.max(0, (now - start) / DURATION));
    // Uneven, like real loading: quick start, a short stall, a fast finish.
    var p = t < 0.45 ? 0.5 * Math.pow(t / 0.45, 0.7) : t < 0.6 ? 0.5 + 0.05 * ((t - 0.45) / 0.15) : 0.55 + 0.45 * Math.pow((t - 0.6) / 0.4, 1.6);
    el.style.setProperty("--p", p.toFixed(4));
    num.textContent = String(Math.round(p * 100)).padStart(3, "0") + "%";
    if (t < 1) requestAnimationFrame(tick);
    else finish();
  }

  function finish() {
    el.classList.add("is-b");
    later(function () { el.classList.add("is-done"); }, 240);
    // The page turns ready a moment before the curtain lifts, so its entrance is already
    // moving underneath and the two overlap instead of leaving an empty beat.
    later(function () { root.classList.add("is-ready"); }, 250);
    later(fly, 420);
  }

  function fly() {
    root.style.overflow = "";
    window.scrollTo(0, 0);
    root.classList.add("is-ready", "pv-flying");
    var from = mark.getBoundingClientRect();
    var logo = document.querySelector("[data-header-logo]");
    var to = logo && logo.getBoundingClientRect();
    if (to && to.width) {
      var dx = to.left + to.width / 2 - (from.left + from.width / 2);
      var dy = to.top + to.height / 2 - (from.top + from.height / 2);
      mark.animate(
        [{ transform: "none" }, { transform: "translate(" + dx + "px, " + dy + "px) scale(" + to.width / from.width + ")" }],
        { duration: 750, easing: "cubic-bezier(0.35, 0, 0, 1)", fill: "forwards" }
      );
    }
    var ground = getComputedStyle(root).getPropertyValue("--color-void").trim() || "#05060a";
    el.animate([{ backgroundColor: ground }, { backgroundColor: "transparent" }], {
      duration: 650,
      delay: 150,
      easing: "cubic-bezier(0.4, 0, 0.1, 1)",
      fill: "forwards"
    });
    el.style.backgroundImage = "none";
    el.style.pointerEvents = "none";
    later(function () {
      root.classList.remove("pv-flying");
      el.hidden = true;
    }, 760);
  }

  // The timer behind the frame fires once that frame has been handed over for painting, so the
  // clock starts when the visitor sees the loader and no part of it is missed.
  requestAnimationFrame(function () {
    later(function () {
      later(function () { el.classList.add("is-a"); }, 80);
      later(function () {
        start = performance.now();
        requestAnimationFrame(tick);
      }, 160);
    }, 0);
  });
})();`;
