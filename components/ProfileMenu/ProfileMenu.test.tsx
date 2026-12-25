import { fireEvent, render, screen } from "@testing-library/react";
import ProfileMenu from "./ProfileMenu";
import { PATHS } from "@/constants/path";
import type { AuthUser } from "@/types/AuthTypes";

const user = {
  id: "1",
  firstName: "Aarav",
  lastName: "Rao",
  username: "aarav",
  email: "aarav@example.com",
} as unknown as AuthUser;

describe("ProfileMenu", () => {
  it("says who is signed in, links to the profile and signs out", () => {
    const onSignOut = jest.fn();
    render(<ProfileMenu user={user} onSignOut={onSignOut} />);

    const trigger = screen.getByRole("button", { name: /Aarav Rao/ });
    expect(screen.queryByText("Sign out")).not.toBeInTheDocument();
    fireEvent.click(trigger);

    expect(screen.getByText(/@aarav/)).toHaveTextContent("aarav@example.com");
    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute(
      "href",
      PATHS.PROFILE,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
