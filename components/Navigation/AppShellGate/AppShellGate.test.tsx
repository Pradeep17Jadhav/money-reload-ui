import { render, screen } from "@testing-library/react";
import AppShellGate from "./AppShellGate";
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

const mockUseAuth = useAuth as unknown as jest.Mock;

const renderAt = (pathname: string, status: string) => {
  mockPathname = pathname;
  mockUseAuth.mockReturnValue({ status });
  return render(
    <AppShellGate>
      <p>page</p>
    </AppShellGate>,
  );
};

describe("AppShellGate", () => {
  it.each(["/expenses", "/profile", "/fd", "/recurring/42"])(
    "wraps %s in the shell for a signed-in user",
    (path) => {
      renderAt(path, "authenticated");
      expect(screen.getByTestId("app-shell")).toBeInTheDocument();
    },
  );

  it.each([
    "/",
    "/about-us",
    "/blog",
    "/calculators",
    "/sip-calculator",
    "/login",
  ])(
    "never shows the shell on the public page %s, even when signed in",
    (path) => {
      renderAt(path, "authenticated");
      expect(screen.queryByTestId("app-shell")).not.toBeInTheDocument();
      expect(screen.getByText("page")).toBeInTheDocument();
    },
  );

  it.each(["unauthenticated", "initialising"])(
    "shows no shell while %s",
    (status) => {
      renderAt("/expenses", status);
      expect(screen.queryByTestId("app-shell")).not.toBeInTheDocument();
    },
  );
});
