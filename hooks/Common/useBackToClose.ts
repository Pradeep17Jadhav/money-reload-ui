import { useEffect, useRef } from "react";

/**
 * Lets the back button or back swipe of a phone close what is open over the page, instead of
 * leaving the page. That works the same in every browser and in the installed app, because each
 * layer that opens adds an entry to the browser's history: going back removes that entry first.
 *
 * An entry carries a mark, `{ id, depth }`, where depth 0 is the page itself. When a layer is
 * closed in another way, its entry is left over. It is taken away a moment later rather than at
 * once, because closing a menu is often the first half of following a link in it.
 */

type Mark = { id: number; depth: number };
type Layer = { close: () => void };

const MARK = "moneyreloadLayer";
/** Long enough for a link that closed the layer to have opened its page. */
const CLEAN_UP_MS = 600;
/** Long enough for a layer that was asked to close to be gone. */
const SETTLE_MS = 60;

const layers: Layer[] = [];
let here: Mark | null = null;
let isLeaving = false;
let addressToKeep: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let isListening = false;

const readMark = (state: unknown): Mark | null =>
  (state as Record<string, Mark | undefined> | null)?.[MARK] ?? null;

const isAt = (mark: Mark | null): boolean => {
  const current = readMark(window.history.state);

  return mark !== null && current?.id === mark.id && current.depth === mark.depth;
};

const writeState = (method: "pushState" | "replaceState", mark: Mark) =>
  window.history[method]({ ...window.history.state, [MARK]: mark }, "");

/** Changes the address without a navigation, and keeps the entry's place among the layers. */
export const replaceAddress = (address: string) => {
  const mark = readMark(window.history.state);
  window.history.replaceState(mark ? { [MARK]: mark } : null, "", address);
};

const cleanUp = () => {
  if (here === null || isLeaving || layers.length >= here.depth || !isAt(here)) return;
  isLeaving = true;
  addressToKeep = window.location.href;
  window.history.go(layers.length - here.depth);
};

/** Makes the history as deep as the layers that are open. */
const sync = () => {
  clearTimeout(timer);
  if (isLeaving) return;
  if (layers.length > 0 && !isAt(here)) {
    here = readMark(window.history.state);
    if (here === null) {
      here = { id: Date.now(), depth: 0 };
      writeState("replaceState", here);
    }
  }
  if (here === null) return;
  while (here.depth < layers.length) {
    here = { id: here.id, depth: here.depth + 1 };
    writeState("pushState", here);
  }
  if (here.depth > layers.length) timer = setTimeout(cleanUp, CLEAN_UP_MS);
};

const onPopState = (event: PopStateEvent) => {
  const before = here;
  const now = readMark(event.state);
  const isSamePage = before !== null && now !== null && now.id === before.id;
  const wasOurs = isLeaving;
  isLeaving = false;
  here = now;

  if (!isSamePage) {
    // Another page, whose own layers are gone. One of its entries may be left over.
    if (now !== null) timer = setTimeout(sync, SETTLE_MS);
    return;
  }

  // The page under a layer is the page itself, so the router has nothing to load.
  event.stopImmediatePropagation();

  if (wasOurs) {
    if (addressToKeep !== null && addressToKeep !== window.location.href) {
      replaceAddress(addressToKeep);
    }
    addressToKeep = null;
    sync();
    return;
  }

  const toClose = layers.slice(now.depth).reverse();
  if (toClose.length === 0 && now.depth < before.depth) {
    // Only a left-over entry was removed, so this press has not done anything yet.
    window.history.back();
    return;
  }
  toClose.forEach((layer) => layer.close());
  // One that stays open, because it is saving, needs its entry again.
  clearTimeout(timer);
  timer = setTimeout(sync, SETTLE_MS);
};

/** Phones and tablets, and a window as narrow as a phone, where dialogs fill the screen. */
const usesBack = () =>
  window.matchMedia?.("(pointer: coarse), (max-width: 600px)")?.matches === true;

export const useBackToClose = (open: boolean, onClose?: () => void) => {
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  });

  useEffect(() => {
    if (!open || !usesBack()) return;
    if (!isListening) {
      isListening = true;
      // Before the router's own listener, which would otherwise answer first.
      window.addEventListener("popstate", onPopState, { capture: true });
    }

    const layer: Layer = { close: () => latest.current?.() };
    layers.push(layer);
    sync();

    return () => {
      layers.splice(layers.indexOf(layer), 1);
      sync();
    };
  }, [open]);
};
