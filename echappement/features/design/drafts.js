"use client";

import { useSyncExternalStore } from "react";
import { decode } from "./design";

// Saved designs live in this browser only: [{ id, name, code, thumb }], newest first.
const KEY = "echappement.designs";
const LIMIT = 12;
const EMPTY = [];
let raw = null;
let list = EMPTY;

function read() {
  let next = null;
  try {
    next = localStorage.getItem(KEY);
  } catch {
    // Storage can be blocked; the tool works without it.
  }
  if (next === raw) return list;
  raw = next;
  try {
    const parsed = JSON.parse(next);
    list = Array.isArray(parsed) ? parsed.filter((d) => d && typeof d.name === "string" && decode(d.code)) : EMPTY;
  } catch {
    list = EMPTY;
  }
  return list;
}

function write(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(KEY));
  return true;
}

function subscribe(onChange) {
  window.addEventListener(KEY, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(KEY, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export const useDrafts = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const saveDraft = (draft) => write([{ id: Date.now(), ...draft }, ...read()].slice(0, LIMIT));
export const removeDraft = (id) => write(read().filter((d) => d.id !== id));
