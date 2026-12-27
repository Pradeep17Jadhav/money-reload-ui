import { render, screen } from "@testing-library/react";
import { useAuth } from "@/contexts/authContext";
import {
  clearStoredSession,
  saveStoredSession,
} from "@/services/auth/tokenStorage";
import SignedInRedirect from "./SignedInRedirect";

const router = { replace: jest.fn() };

jest.mock("next/navigation", () => ({ useRouter: () => router }));
jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));

const renderAs = (status: string, isReconnecting = false) => {
  (useAuth as jest.Mock).mockReturnValue({ status, isReconnecting });
  render(<SignedInRedirect>Landing page</SignedInRedirect>);
};

const storeLogin = () =>
  saveStoredSession({
    accessToken: "access-1",
    refreshToken: "refresh-1",
    expiresIn: 900,
    expiresAt: Date.now() + 900_000,
  });

describe("SignedInRedirect", () => {
  beforeEach(() => {
    router.replace.mockReset();
    clearStoredSession();
  });

  it("opens the dashboard for someone signed in", () => {
    renderAs("authenticated");
    expect(router.replace).toHaveBeenCalledWith("/overview");
    expect(screen.queryByText("Landing page")).not.toBeInTheDocument();
  });

  it.each(["unauthenticated", "initialising"])(
    "shows the landing page to a visitor while %s",
    (status) => {
      renderAs(status);
      expect(screen.getByText("Landing page")).toBeInTheDocument();
      expect(router.replace).not.toHaveBeenCalled();
    },
  );

  it("holds the landing page back while a stored login is being checked", () => {
    storeLogin();
    renderAs("initialising");
    expect(screen.queryByText("Landing page")).not.toBeInTheDocument();
  });

  it("shows the landing page when the server cannot check the login", () => {
    storeLogin();
    renderAs("initialising", true);
    expect(screen.getByText("Landing page")).toBeInTheDocument();
  });
});
