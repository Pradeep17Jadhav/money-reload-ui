import { render, screen } from "@testing-library/react";
import ProfilePage from "@/components/Profile/ProfilePage";
import { useAuth } from "@/contexts/authContext";
import { createAuthUser } from "@/tests/factories/authFactories";

jest.mock("@/contexts/authContext", () => ({ useAuth: jest.fn() }));
jest.mock("@/components/RequireAuth/RequireAuth", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("@/components/Profile/TelegramPanel/TelegramPanel", () => ({
  __esModule: true,
  default: () => <div data-testid="telegram" />,
}));
jest.mock("@/components/Profile/SecurityPanel/SecurityPanel", () => ({
  __esModule: true,
  default: () => <div data-testid="security" />,
}));
jest.mock("@/components/CurrencySelector/CurrencySelector", () => ({
  __esModule: true,
  default: () => null,
}));

it("shows the account and its settings, and reads no money", () => {
  const authorisedRequest = jest.fn();
  const user = createAuthUser();
  (useAuth as unknown as jest.Mock).mockReturnValue({
    user,
    status: "authenticated",
    refreshUser: jest.fn(),
    authorisedRequest,
  });
  render(<ProfilePage />);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Profile");
  expect(screen.getByTestId("profile-identity")).toHaveTextContent(user.email);
  expect(screen.getByTestId("profile-edit")).toBeInTheDocument();
  expect(screen.getByTestId("telegram")).toBeInTheDocument();
  expect(screen.getByTestId("security")).toBeInTheDocument();
  expect(authorisedRequest).not.toHaveBeenCalled();
});
