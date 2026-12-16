import { act, renderHook } from "@testing-library/react";
import { usePendingDelete } from "./usePendingDelete";

describe("usePendingDelete", () => {
  it("opens for an item, deletes it on confirm and closes", async () => {
    const onDelete = jest.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() =>
      usePendingDelete<{ id: string }>(onDelete),
    );

    expect(result.current.isOpen).toBe(false);

    act(() => result.current.ask({ id: "a" }));
    expect(result.current.isOpen).toBe(true);
    expect(result.current.pending).toEqual({ id: "a" });

    await act(async () => {
      await result.current.confirm();
    });

    expect(onDelete).toHaveBeenCalledWith({ id: "a" });
    expect(result.current.isOpen).toBe(false);
    expect(result.current.isDeleting).toBe(false);
  });

  it("closes without deleting on cancel", () => {
    const onDelete = jest.fn();
    const { result } = renderHook(() => usePendingDelete<string>(onDelete));

    act(() => result.current.ask("x"));
    act(() => result.current.cancel());

    expect(result.current.isOpen).toBe(false);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("closes even when the delete fails", async () => {
    const onDelete = jest.fn().mockRejectedValue(new Error("nope"));
    const { result } = renderHook(() => usePendingDelete<string>(onDelete));

    act(() => result.current.ask("x"));
    await act(async () => {
      await result.current.confirm().catch(() => undefined);
    });

    expect(result.current.isOpen).toBe(false);
  });
});
