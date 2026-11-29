import { screen } from "@testing-library/react";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import Page from "@/app/page";

describe("Home page", () => {
  it("renders the introduction, features and offering sections", async () => {
    await renderPageWithProviders(Page);

    expect(
      screen.getByRole("heading", { level: 1, name: /All Things Money/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Smart financial tools, made simple" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "What We Offer?" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Check our tools/ })).toHaveAttribute(
      "href",
      "/calculators"
    );
  });
});
