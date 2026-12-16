import { render, screen } from "@testing-library/react";
import SiteFrame from "./SiteFrame";
import { useAuth } from "@/contexts/authContext";

let mockPathname = "/";

jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

jest.mock("../AppShell/AppShell", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="app-shell">{children}</div>
  ),
}));

jest.mock("@/components/AppBar/AppBar", () => ({
  __esModule: true,
  default: () => <div data-testid="public-navbar" />,
}));

jest.mock("@/components/Footer/Footer", () => ({
  __esModule: true,
  default: () => <div data-testid="footer" />,
}));

const mockUseAuth = useAuth as unknown as jest.Mock;

const renderAt = (pathname: string, status: string) => {
  mockPathname = pathname;
  mockUseAuth.mockReturnValue({ status });
  return render(
    <SiteFrame>
      <p>page</p>
    </SiteFrame>,
  );
};

describe("SiteFrame", () => {
  it.each([
    "/expenses",
    "/profile",
    "/recurring/42",
    "/",
    "/calculators",
    "/sip-calculator",
    "/blog",
  ])("gives a signed-in user the app frame on %s", (path) => {
    renderAt(path, "authenticated");
    expect(screen.getByTestId("app-shell")).toBeInTheDocument();
    expect(screen.queryByTestId("public-navbar")).not.toBeInTheDocument();
    expect(screen.getByText("page")).toBeInTheDocument();
  });

  it.each(["/login", "/register"])(
    "keeps the sign-in screen %s frameless even with a session",
    (path) => {
      renderAt(path, "authenticated");
      expect(screen.queryByTestId("app-shell")).not.toBeInTheDocument();
      expect(screen.getByTestId("public-navbar")).toBeInTheDocument();
    },
  );

  it.each(["unauthenticated", "initialising"])(
    "shows the public navbar and footer while %s",
    (status) => {
      renderAt("/expenses", status);
      expect(screen.queryByTestId("app-shell")).not.toBeInTheDocument();
      expect(screen.getByTestId("public-navbar")).toBeInTheDocument();
      expect(screen.getByTestId("footer")).toBeInTheDocument();
      expect(screen.getByText("page")).toBeInTheDocument();
    },
  );
});
