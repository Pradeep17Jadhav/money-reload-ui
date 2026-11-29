import { render, screen } from "@testing-library/react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CalculatorBannerItem from "@/components/CalculatorBannerItem/CalculatorBannerItem";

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

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt }: { src: string; alt: string }) => <img src={src} alt={alt} />,
}));

const light = createTheme({ palette: { mode: "light" } });
const dark = createTheme({ palette: { mode: "dark" } });

describe("CalculatorBannerItem", () => {
  it("keeps its destination, label, description and image", () => {
    render(
      <CalculatorBannerItem
        img="/images/sip.png"
        label="SIP Calculator"
        path="/sip-calculator"
        desciption="Plan monthly investments"
        className="tile-class"
      />
    );

    expect(screen.getByRole("link", { name: /SIP Calculator/ })).toHaveAttribute(
      "href",
      "/sip-calculator"
    );
    expect(screen.getByText("SIP Calculator")).toBeInTheDocument();
    expect(screen.getByText("Plan monthly investments")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "SIP Calculator" })).toHaveAttribute(
      "src",
      "/images/sip.png"
    );
    expect(screen.getByRole("link", { name: /SIP Calculator/ }).firstChild).toHaveClass(
      "tile-class"
    );
  });

  it("omits the description slot when no copy is supplied", () => {
    render(
      <CalculatorBannerItem
        img="/images/fd.png"
        label="FD Calculator"
        path="/fd-calculator"
      />
    );

    expect(screen.getByRole("link", { name: /FD Calculator/ })).toBeInTheDocument();
    expect(screen.queryByText(/Plan monthly/)).not.toBeInTheDocument();
  });

  it.each([
    ["light", light, "/images/sip.png"],
    ["dark", dark, "/images/sip-dark.png"],
  ] as const)("uses the %s image variant", (_, theme, expectedSrc) => {
    render(
      <ThemeProvider theme={theme}>
        <CalculatorBannerItem
          img="/images/sip.png"
          label="SIP Calculator"
          path="/sip-calculator"
        />
      </ThemeProvider>
    );

    expect(screen.getByRole("img", { name: "SIP Calculator" })).toHaveAttribute(
      "src",
      expectedSrc
    );
  });
});
