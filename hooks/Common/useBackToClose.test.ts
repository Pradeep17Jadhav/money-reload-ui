import { act, renderHook } from "@testing-library/react";
import { useBackToClose } from "./useBackToClose";

class FakeWatcher {
  static live: FakeWatcher[] = [];
  onclose: (() => void) | null = null;
  constructor() {
    FakeWatcher.live.push(this);
  }
  destroy() {
    FakeWatcher.live = FakeWatcher.live.filter((watcher) => watcher !== this);
  }
}

const pressBack = () => act(() => FakeWatcher.live.at(-1)?.onclose?.());

describe("useBackToClose", () => {
  const originalMatchMedia = window.matchMedia;
  const setTouch = (matches: boolean) => {
    window.matchMedia = (() => ({
      matches,
    })) as unknown as typeof window.matchMedia;
  };

  beforeEach(() => {
    FakeWatcher.live = [];
    Object.assign(window, { CloseWatcher: FakeWatcher });
    setTouch(true);
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    delete (window as { CloseWatcher?: unknown }).CloseWatcher;
  });

  it("closes on back while open, and lets go once closed", () => {
    const onClose = jest.fn();
    const { rerender } = renderHook(
      ({ open }) => useBackToClose(open, onClose),
      {
        initialProps: { open: false },
      },
    );
    expect(FakeWatcher.live).toHaveLength(0);

    rerender({ open: true });
    pressBack();
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender({ open: false });
    expect(FakeWatcher.live).toHaveLength(0);
  });

  it("keeps watching a dialog that may not close yet", () => {
    const onClose = jest.fn();
    const { rerender } = renderHook(
      ({ close }: { close?: () => void }) => useBackToClose(true, close),
      { initialProps: {} as { close?: () => void } },
    );
    pressBack();
    rerender({ close: onClose });
    pressBack();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does nothing without a touch screen", () => {
    setTouch(false);
    renderHook(() => useBackToClose(true, jest.fn()));
    expect(FakeWatcher.live).toHaveLength(0);
  });
});
