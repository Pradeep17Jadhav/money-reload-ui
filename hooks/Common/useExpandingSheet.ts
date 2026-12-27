"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useBackToClose } from "./useBackToClose";

const SETTLE_MS = 280;
const EASING = "cubic-bezier(0.22, 0.61, 0.36, 1)";
/** How far a drag has to go to change the sheet, unless it is a flick. */
const COMMIT_PX = 48;
/** Pixels per millisecond from which a short drag still counts. */
const FLICK_SPEED = 0.35;

type Drag = {
  x: number;
  y: number;
  lastY: number;
  lastTime: number;
  speed: number;
  /** `block` keeps the page behind a full sheet still. */
  mode: "undecided" | "native" | "block" | "move";
};

/**
 * A list below other content that a swipe up lifts over it, to fill the screen under the top bar.
 * A swipe down from the start of the list, the back button or `toggle` puts it back.
 *
 * `slotRef` goes on a wrapper that keeps the place of the sheet, `sheetRef` on the sheet, which
 * the stylesheet fixes to the screen while it has `data-lifted`.
 */
export const useExpandingSheet = (isEnabled: boolean) => {
  const slotRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const [isFull, setIsFull] = useState(false);
  const full = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /** How far below its full position the sheet rests. */
  const restOffset = useCallback((): number => {
    const slot = slotRef.current;
    const sheet = sheetRef.current;
    if (!slot || !sheet) return 0;
    const top = Number.parseFloat(getComputedStyle(sheet).top) || 0;

    return Math.max(0, slot.getBoundingClientRect().top - top);
  }, []);

  const lift = useCallback(() => {
    const slot = slotRef.current;
    const sheet = sheetRef.current;
    if (!slot || !sheet) return;
    clearTimeout(timer.current);
    if (sheet.dataset.lifted === undefined) {
      // The page keeps its height, so nothing jumps when the sheet leaves it.
      slot.style.minHeight = `${slot.offsetHeight}px`;
      sheet.dataset.lifted = "";
      sheet.style.transform = `translateY(${restOffset()}px)`;
    }
    sheet.style.transition = "none";
  }, [restOffset]);

  const settle = useCallback(
    (toFull: boolean) => {
      const slot = slotRef.current;
      const sheet = sheetRef.current;
      if (!slot || !sheet) return;
      lift();
      if (!toFull) sheet.scrollTop = 0;
      // Read, so that the move starts from where the sheet is now.
      void sheet.offsetHeight;
      const isReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      const duration = isReduced ? 0 : SETTLE_MS;
      sheet.style.transition = `transform ${duration}ms ${EASING}`;
      sheet.style.transform = `translateY(${toFull ? 0 : restOffset()}px)`;
      full.current = toFull;
      setIsFull(toFull);
      timer.current = setTimeout(() => {
        sheet.style.transition = "";
        sheet.style.transform = "";
        if (toFull) {
          // The top bar scrolls with the page on a phone, and it has to be above the sheet.
          window.scrollTo({ top: 0, behavior: "instant" });
          return;
        }
        delete sheet.dataset.lifted;
        slot.style.minHeight = "";
      }, duration);
    },
    [lift, restOffset],
  );

  const collapse = useCallback(() => settle(false), [settle]);
  const toggle = useCallback(() => settle(!full.current), [settle]);
  useBackToClose(isEnabled && isFull, collapse);

  useEffect(() => {
    const slot = slotRef.current;
    const sheet = sheetRef.current;
    if (!isEnabled || !slot || !sheet) return;
    let drag: Drag | null = null;

    const onStart = (event: TouchEvent) => {
      const target = event.target as Element;
      const touch = event.touches[0];
      // The tab bar has a swipe of its own, and dialogs are outside the frame of the page.
      const isPage = target.closest?.("[data-app-shell]") && !target.closest("nav[data-tab-bar]");
      if (event.touches.length !== 1 || !isPage) {
        if (drag?.mode === "move") settle(full.current);
        drag = null;
        return;
      }
      drag = {
        x: touch.clientX,
        y: touch.clientY,
        lastY: touch.clientY,
        lastTime: event.timeStamp,
        speed: 0,
        mode: "undecided",
      };
    };

    const decide = (event: TouchEvent, dx: number, dy: number): Drag["mode"] => {
      if (Math.abs(dx) > Math.abs(dy)) return "native";
      const isInside = sheet.contains(event.target as Node);
      if (full.current) {
        if (dy > 0) return isInside && sheet.scrollTop > 0 ? "native" : "move";

        return isInside && sheet.scrollHeight > sheet.clientHeight ? "native" : "block";
      }
      // On a short phone, what is above the list is scrolled into view first.
      const bottom =
        document.querySelector("nav[data-tab-bar]")?.getBoundingClientRect().top ??
        window.innerHeight;
      const isAboveInView = slot.getBoundingClientRect().top <= bottom;

      return dy < 0 && isAboveInView ? "move" : "native";
    };

    const onMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!drag || !touch) return;
      const dy = touch.clientY - drag.y;
      if (drag.mode === "undecided") {
        const dx = touch.clientX - drag.x;
        if (dx === 0 && dy === 0) return;
        drag.mode = decide(event, dx, dy);
        if (drag.mode === "move") lift();
      }
      if (drag.mode === "native") return;
      if (event.cancelable) event.preventDefault();
      if (drag.mode === "block") return;

      const elapsed = event.timeStamp - drag.lastTime;
      if (elapsed > 0) drag.speed = (touch.clientY - drag.lastY) / elapsed;
      drag.lastY = touch.clientY;
      drag.lastTime = event.timeStamp;
      const rest = restOffset();
      const offset = Math.min(rest, Math.max(0, (full.current ? 0 : rest) + dy));
      sheet.style.transform = `translateY(${offset}px)`;
    };

    const onEnd = () => {
      if (drag?.mode === "move") {
        const moved = drag.lastY - drag.y;
        const isDown = moved > COMMIT_PX || drag.speed > FLICK_SPEED;
        const isUp = moved < -COMMIT_PX || drag.speed < -FLICK_SPEED;
        settle(full.current ? !isDown : isUp);
      }
      drag = null;
    };

    const onCancel = () => {
      if (drag?.mode === "move") settle(full.current);
      drag = null;
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onCancel);

    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onCancel);
      // Turned to a wider screen, where the list has a place of its own.
      clearTimeout(timer.current);
      sheet.style.transition = "";
      sheet.style.transform = "";
      delete sheet.dataset.lifted;
      slot.style.minHeight = "";
      full.current = false;
      setIsFull(false);
    };
  }, [isEnabled, lift, restOffset, settle]);

  return { slotRef, sheetRef, isFull, toggle };
};
