"use client";

import { useSyncExternalStore } from "react";

/*
  The comparison list: up to three product slugs kept in localStorage, shared by every
  "Compare" toggle and the floating tray, and synced across tabs.
*/
const KEY = "ech-compare";
export const COMPARE_MAX = 3;
const listeners = new Set();
let cache = null;

function read() {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    cache = Array.isArray(raw) ? raw.filter((s) => typeof s === "string" && /^[a-z0-9-]{1,160}$/.test(s)).slice(0, COMPARE_MAX) : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(list) {
  cache = list;
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Private mode or storage full: the list still works for this page view.
  }
  listeners.forEach((l) => l());
}

function subscribe(cb) {
  listeners.add(cb);
  const onStorage = (e) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY = [];
export function useCompareList() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function toggleCompare(slug) {
  const list = read();
  if (list.includes(slug)) {
    write(list.filter((s) => s !== slug));
    return "removed";
  }
  if (list.length >= COMPARE_MAX) return "full";
  write([...list, slug]);
  return "added";
}

export function setCompare(slugs) {
  write(slugs.slice(0, COMPARE_MAX));
}

export function clearCompare() {
  write([]);
}
