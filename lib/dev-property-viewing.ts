"use client";

// The "viewing list": the homes a visitor wants to see in person,
// remembered in this browser (localStorage) like the experiences basket,
// and carried into the viewing-trip page.

import { useSyncExternalStore } from "react";
import { trackCartChange } from "./analytics";

export type ViewingPick = { id: string; title: string; href: string; area: string; priceEur: number | null; img?: string };

const KEY = "lr-viewing-list";
const EVT = "lr-viewing-change";
const EMPTY: ViewingPick[] = [];
let cacheRaw: string | null = null;
let cacheVal: ViewingPick[] = EMPTY;

function read(): ViewingPick[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === cacheRaw) return cacheVal;
    cacheRaw = raw;
    const v = raw ? JSON.parse(raw) : [];
    cacheVal = Array.isArray(v) ? v.filter((p) => p && typeof p.id === "string" && typeof p.title === "string") : EMPTY;
  } catch {
    cacheVal = EMPTY;
  }
  return cacheVal;
}
function write(next: ViewingPick[], added?: ViewingPick) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: the list simply isn't remembered */
  }
  window.dispatchEvent(new CustomEvent(EVT, { detail: { added } }));
}
function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

// add_to_cart / remove_from_cart (and Meta AddToCart), as the experiences basket
// sends them, tagged "property". The id matches the Meta catalogue row
// ("home-<listing id>"); no price, since a home's asking price is not basket value.
function trackViewingChange(action: "add" | "remove", p: ViewingPick) {
  trackCartChange({ action, item: { item_id: `home-${p.id}`, item_name: p.title, item_category: "property" }, listName: "Viewing day" });
}

export function useViewing() {
  const picks = useSyncExternalStore(subscribe, read, () => EMPTY);
  const has = (id: string) => picks.some((p) => p.id === id);
  const add = (p: ViewingPick) => {
    const cur = read();
    if (cur.some((x) => x.id === p.id)) return;
    write([...cur, p], p);
    trackViewingChange("add", p);
  };
  const remove = (id: string) => {
    const cur = read();
    const gone = cur.find((p) => p.id === id);
    if (!gone) return;
    write(cur.filter((p) => p.id !== id));
    trackViewingChange("remove", gone);
  };
  const toggle = (p: ViewingPick) => (read().some((x) => x.id === p.id) ? remove(p.id) : add(p));
  const clear = () => write([]);
  return { picks, has, add, remove, toggle, clear };
}

export function onViewingAdded(cb: (p: ViewingPick) => void) {
  const h = (e: Event) => {
    const a = (e as CustomEvent<{ added?: ViewingPick }>).detail?.added;
    if (a) cb(a);
  };
  window.addEventListener(EVT, h);
  return () => window.removeEventListener(EVT, h);
}

/** Up to four viewings a day (as the day bar shows them); Luxor homes get their own days. */
export function tripDays(picks: ViewingPick[]) {
  const luxor = picks.filter((p) => /luxor/i.test(p.area)).length;
  const coast = picks.length - luxor;
  return Math.max(1, Math.ceil(coast / 4) + Math.ceil(luxor / 4));
}
