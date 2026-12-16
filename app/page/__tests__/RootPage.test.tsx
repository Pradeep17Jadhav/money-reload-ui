import { screen } from "@testing-library/react";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import Page from "@/app/page";

describe("Home page", () => {
  it("renders the hero, tools, workspace and how-it-works sections", async () => {
    await renderPageWithProviders(Page);

    expect(
      screen.getByRole("heading", { level: 1, name: /All Things Money/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Smart financial tools, made simple",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "From a quick sum to a clear plan" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /Explore calculators/ })[0],
    ).toHaveAttribute("href", "/calculators");
  });
});
