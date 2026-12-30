import { render, screen } from "@testing-library/react";
import { useSearchParams } from "next/navigation";
import LoginPage from "../LoginPage";
import { loginPathWith } from "@/constants/loginNotice";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: jest.fn() }),
  useSearchParams: jest.fn(),
}));
jest.mock("@/contexts/authContext", () => ({
  useAuth: () => ({ status: "unauthenticated", sessionRestoreMessage: null, signIn: jest.fn() }),
}));

const openAt = (path: string) => {
  (useSearchParams as unknown as jest.Mock).mockReturnValue(
    new URL(path, "http://localhost").searchParams,
  );
  render(<LoginPage />);
};

describe("LoginPage", () => {
  it("says that the password was changed", () => {
    openAt(loginPathWith("password_changed"));
    expect(screen.getByRole("status")).toHaveTextContent("Your password is changed.");
  });

  it.each(["/login", "/login?notice=Call+this+number", "/login?notice=toString"])(
    "says nothing at %s",
    (path) => {
      openAt(path);
      expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.queryByText(/call this number/i)).not.toBeInTheDocument();
    },
  );
});
