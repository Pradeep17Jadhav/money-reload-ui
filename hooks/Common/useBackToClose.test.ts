import { act, renderHook } from "@testing-library/react";
import { replaceAddress, useBackToClose } from "./useBackToClose";

const wait = (ms: number) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));
const pressBack = async () => {
  window.history.back();
  await wait(150);
};

/** A dialog that is open until it is asked to close. */
const openLayer = (onClose = jest.fn()) => {
  const view = renderHook(({ open }) => useBackToClose(open, onClose), {
    initialProps: { open: true },
  });
  onClose.mockImplementation(() => view.rerender({ open: false }));

  return { onClose, close: () => view.rerender({ open: false }), unmount: view.unmount };
};

describe("useBackToClose", () => {
  const originalMatchMedia = window.matchMedia;
  const setPhone = (matches: boolean) => {
    window.matchMedia = (() => ({ matches })) as unknown as typeof window.matchMedia;
  };

  beforeEach(() => {
    setPhone(true);
    window.history.pushState(null, "", "/before");
    window.history.pushState(null, "", "/page");
  });

  afterEach(async () => {
    await wait(700);
    window.matchMedia = originalMatchMedia;
  });

  it("closes the layer on back and stays on the page, then leaves it", async () => {
    const { onClose } = openLayer();
    await pressBack();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(window.location.pathname).toBe("/page");

    await pressBack();
    expect(window.location.pathname).toBe("/before");
  });

  it("closes one layer for each press, the top one first", async () => {
    const details = openLayer();
    const question = openLayer();
    await pressBack();
    expect(question.onClose).toHaveBeenCalledTimes(1);
    expect(details.onClose).not.toHaveBeenCalled();

    await pressBack();
    expect(details.onClose).toHaveBeenCalledTimes(1);
    expect(window.location.pathname).toBe("/page");
  });

  it("keeps a layer that may not close yet, and closes it later", async () => {
    let isSaving = true;
    const layer = openLayer();
    const close = layer.close;
    layer.onClose.mockImplementation(() => {
      if (!isSaving) close();
    });
    await pressBack();
    expect(window.location.pathname).toBe("/page");

    isSaving = false;
    await pressBack();
    expect(layer.onClose).toHaveBeenCalledTimes(2);
    expect(window.location.pathname).toBe("/page");
  });

  it.each([
    ["at once", 0],
    ["later", 750],
  ])(
    "leaves the page with one press after the layer was closed by its button, %s",
    async (_, ms) => {
      openLayer().close();
      await wait(ms);
      expect(window.location.pathname).toBe("/page");
      await pressBack();
      expect(window.location.pathname).toBe("/before");
    },
  );

  it("does not undo a link that closed the layer", async () => {
    const { close } = openLayer();
    close();
    window.history.pushState(null, "", "/next");
    await wait(750);
    expect(window.location.pathname).toBe("/next");
  });

  it("keeps an address that changed while the layer was open", async () => {
    window.history.replaceState(null, "", "/page?new=1");
    const { close } = openLayer();
    replaceAddress("/page");
    close();
    await wait(750);
    expect(window.location.href).toMatch(/\/page$/);
  });

  it("leaves the history alone on a desktop", async () => {
    setPhone(false);
    const before = window.history.length;
    const { onClose } = openLayer();
    expect(window.history.length).toBe(before);
    expect(onClose).not.toHaveBeenCalled();
  });
});
