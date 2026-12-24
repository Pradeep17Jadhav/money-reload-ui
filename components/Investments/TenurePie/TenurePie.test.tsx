import { render, screen } from "@testing-library/react";
import TenurePie from "./TenurePie";

describe("TenurePie", () => {
  it.each([
    [42, "42"],
    [130, "100"],
    [-5, "0"],
  ])("shows %i%% as %s", (percent, shown) => {
    render(<TenurePie percent={percent} />);

    expect(
      screen.getByRole("progressbar", { name: "Tenure completed" }),
    ).toHaveAttribute("aria-valuenow", shown);
    expect(screen.getByText(`${shown}%`)).toBeInTheDocument();
  });
});
