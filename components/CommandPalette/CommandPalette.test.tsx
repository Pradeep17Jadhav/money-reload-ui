import { fireEvent, render, screen } from "@testing-library/react";
import CommandPalette from "./CommandPalette";

const push = jest.fn();

jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
jest.mock("@/contexts/authContext", () => ({
  useAuth: () => ({ status: "anonymous" }),
}));
jest.mock("@/hooks/Navigation/useToolLinks", () => {
  const { getToolLinks } = jest.requireActual("@/constants/tools");
  const tools = getToolLinks({ currency: "INR", isINR: true });

  return { useToolLinks: () => tools };
});

describe("CommandPalette", () => {
  beforeEach(() => push.mockClear());

  it("finds a page by its words in any order and opens it", () => {
    const onClose = jest.fn();
    render(<CommandPalette open onClose={onClose} />);
    const input = screen.getByRole("combobox");

    fireEvent.change(input, { target: { value: "CALCULATOR sip" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(push).toHaveBeenCalledWith("/sip-calculator");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("says so when no page matches", () => {
    render(<CommandPalette open onClose={jest.fn()} />);

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "zzzz" },
    });

    expect(screen.getByText("No page matches “zzzz”.")).toBeInTheDocument();
  });
});
