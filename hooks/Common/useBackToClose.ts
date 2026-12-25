import { useEffect, useRef, useState } from "react";

/** Not in TypeScript's DOM types yet, and not in Safari, where phones have no back button. */
type CloseWatcherLike = { onclose: (() => void) | null; destroy: () => void };
type CloseWatcherWindow = { CloseWatcher?: new () => CloseWatcherLike };

/**
 * Lets the back button or back gesture of a phone close what is open over the page, as in an
 * installed app, instead of leaving the page. Touch screens only: with a keyboard the same
 * signal is Escape, which uireload handles already.
 */
export const useBackToClose = (open: boolean, onClose?: () => void) => {
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  });
  // A watcher works once. A dialog that stays open, because it is saving, needs a new one.
  const [used, setUsed] = useState(0);

  useEffect(() => {
    const { CloseWatcher } = window as unknown as CloseWatcherWindow;
    if (
      !open ||
      !CloseWatcher ||
      !window.matchMedia?.("(pointer: coarse)").matches
    )
      return;

    const watcher = new CloseWatcher();
    watcher.onclose = () => {
      latest.current?.();
      setUsed((count) => count + 1);
    };
    return () => {
      watcher.onclose = null;
      watcher.destroy();
    };
  }, [open, used]);
};
