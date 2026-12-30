import { act, renderHook, waitFor } from "@testing-library/react";
import { useAuth } from "@/contexts/authContext";
import { getCached, setCacheOwner } from "@/helpers/localCache";
import { useCachedRequest } from "@/hooks/Finance/useCachedRequest";
import {
  createApiError,
  createDeferred,
} from "@/tests/factories/authFactories";
import { AuthErrorCode } from "@/types/AuthTypes";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));

const load = jest.fn<Promise<string>, [unknown]>();

const renderRequest = (key: string | null = "loans") =>
  renderHook(({ name }) => useCachedRequest(name, load), {
    initialProps: { name: key },
  });

describe("useCachedRequest", () => {
  beforeEach(() => {
    localStorage.clear();
    setCacheOwner(null);
    setCacheOwner("a");
    load.mockReset();
    (useAuth as jest.Mock).mockReturnValue({ authorisedRequest: jest.fn() });
  });

  it("shows the last answer at once on the next visit, then the fresh one", async () => {
    load.mockResolvedValueOnce("old");
    const first = renderRequest();
    expect(first.result.current.isLoading).toBe(true);
    await waitFor(() => expect(first.result.current.data).toBe("old"));
    first.unmount();

    const fresh = createDeferred<string>();
    load.mockReturnValueOnce(fresh.promise);
    const second = renderRequest();

    expect(second.result.current.data).toBe("old");
    expect(second.result.current.isLoading).toBe(false);

    await act(async () => fresh.resolve("new"));
    expect(second.result.current.data).toBe("new");
  });

  it("keeps the data on screen when a refresh fails", async () => {
    load.mockResolvedValueOnce("old");
    const { result } = renderRequest();
    await waitFor(() => expect(result.current.data).toBe("old"));

    load.mockRejectedValueOnce(createApiError(AuthErrorCode.NETWORK_ERROR));
    act(() => result.current.refetch());
    await waitFor(() => expect(result.current.error).not.toBeNull());

    expect(result.current.data).toBe("old");
    expect(result.current.isLoading).toBe(false);
  });

  it("never shows one key's answer under another", async () => {
    load.mockResolvedValueOnce("june");
    const { result, rerender } = renderRequest("june");
    await waitFor(() => expect(result.current.data).toBe("june"));

    load.mockReturnValueOnce(createDeferred<string>().promise);
    rerender({ name: "july" });

    expect(result.current.data).toBeNull();
    expect(result.current.isLoading).toBe(true);
  });

  it("does not keep an answer that arrives after another user signed in", async () => {
    const pending = createDeferred<string>();
    load.mockReturnValueOnce(pending.promise);
    renderRequest();
    setCacheOwner("b");
    await act(async () => pending.resolve("a's loans"));

    expect(getCached("loans")).toBeNull();
  });

  it("shares one request between panels that ask together, but not with a reload", async () => {
    const pending = createDeferred<string>();
    load.mockReturnValueOnce(pending.promise);
    const first = renderRequest();
    const second = renderRequest();
    expect(load).toHaveBeenCalledTimes(1);

    load.mockResolvedValueOnce("after the change");
    act(() => second.result.current.refetch());
    await waitFor(() => expect(second.result.current.data).toBe("after the change"));
    expect(load).toHaveBeenCalledTimes(2);

    await act(async () => pending.resolve("shared"));
    expect(first.result.current.data).toBe("shared");
    expect(second.result.current.data).toBe("after the change");
  });

  it("asks for nothing without a key", () => {
    const { result } = renderRequest(null);

    expect(load).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);
  });
});
