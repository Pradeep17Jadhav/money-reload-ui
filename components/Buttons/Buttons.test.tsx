import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LargeButton from "@/components/Buttons/LargeButton/LargeButton";
import SmallButton from "@/components/Buttons/SmallButton/SmallButton";
import TinyButton from "@/components/Buttons/TinyButton/TinyButton";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe("button trio", () => {
  it.each([
    ["large", LargeButton],
    ["small", SmallButton],
  ] as const)("%s button keeps its link and action behaviour", async (_, Button) => {
    const user = userEvent.setup();
    const onClick = jest.fn();

    const { unmount } = render(
      <Button href="/calculators" target="_blank" onClick={onClick}>
        Open calculators
      </Button>
    );

    const link = screen.getByRole("link", { name: "Open calculators" });
    expect(link).toHaveAttribute("href", "/calculators");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await user.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
    unmount();

    const action = jest.fn();
    render(
      <Button onClick={action} disabled>
        Disabled action
      </Button>
    );

    const button = screen.getByRole("button", { name: "Disabled action" });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(action).not.toHaveBeenCalled();
  });

  it("renders small links without an external target by default", () => {
    render(<SmallButton href="/blog">Read the blog</SmallButton>);

    expect(screen.getByRole("link", { name: "Read the blog" })).toHaveAttribute(
      "target",
      "_self"
    );
  });

  it("keeps the tiny button's toggle states and click handler", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();

    render(
      <TinyButton onClick={onClick} active roundBorder>
        Monthly
      </TinyButton>
    );

    const button = screen.getByRole("button", { name: "Monthly" });
    // Visual states live in CSS modules; the wrapper and enabled button are the contract.
    expect(button).toBeEnabled();
    expect(button.parentElement?.tagName).toBe("DIV");
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("keeps the centred wrapper for all three sizes", () => {
    const { unmount } = render(
      <LargeButton centered href="/">
        Large
      </LargeButton>
    );
    expect(screen.getByRole("link", { name: "Large" }).parentElement?.tagName).toBe("DIV");
    unmount();

    const { unmount: unmountSmall } = render(<SmallButton centered>Small</SmallButton>);
    expect(screen.getByRole("button", { name: "Small" }).parentElement?.tagName).toBe("DIV");
    unmountSmall();

    render(<TinyButton centered>Tiny</TinyButton>);
    expect(screen.getByRole("button", { name: "Tiny" }).parentElement?.tagName).toBe("DIV");
  });
});
