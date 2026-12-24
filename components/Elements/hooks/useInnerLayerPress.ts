import { useEffect, useRef } from "react";
import type { RefObject } from "react";

/* uireload's dropdown list, and the calendar the date pickers open. */
const INNER_LAYER_SELECTOR =
  ".uir-select__popover, .uir-combobox__popover, .MuiPickersPopper-root";

/**
 * Whether the last press began while a dropdown or calendar was open on top. Such a press only
 * closes that inner layer, so what lies behind must stay open and keep what was typed.
 *
 * Read on `window` in the capture phase, which runs before the inner layer closes itself.
 */
export const useInnerLayerPress = (): RefObject<boolean> => {
  const startedInInnerLayer = useRef(false);

  useEffect(() => {
    const handlePointerDown = () => {
      startedInInnerLayer.current =
        document.querySelector(INNER_LAYER_SELECTOR) !== null;
    };

    window.addEventListener("pointerdown", handlePointerDown, true);
    return () =>
      window.removeEventListener("pointerdown", handlePointerDown, true);
  }, []);

  return startedInInnerLayer;
};
