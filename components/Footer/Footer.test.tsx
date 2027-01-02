import { render, screen, within } from "@testing-library/react";
import { FOOTER_PROJECTS, PROJECTS } from "@/constants/projects";
import Footer from "./Footer";

const projectUrls: string[] = Object.values(PROJECTS).map(({ url }) => url);

const projectLinks = () =>
  screen
    .getAllByRole("link")
    .filter((link) => projectUrls.includes(link.getAttribute("href") ?? ""));

describe("Footer", () => {
  it("ends the full footer's columns with two to four other projects", () => {
    render(<Footer />);
    const columns = within(screen.getByRole("navigation", { name: "Footer" }));

    expect(columns.getAllByRole("heading").at(-1)).toHaveTextContent(
      "More from Pradeep",
    );
    expect(FOOTER_PROJECTS.length).toBeGreaterThanOrEqual(2);
    expect(FOOTER_PROJECTS.length).toBeLessThanOrEqual(4);
    expect(FOOTER_PROJECTS).not.toContain(PROJECTS.moneyreload);
    expect(FOOTER_PROJECTS).not.toContain(PROJECTS.uireload);
    expect(
      columns
        .getAllByRole("link")
        .slice(-FOOTER_PROJECTS.length)
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual(FOOTER_PROJECTS.map(({ name, url }) => [name, url]));
  });

  it("credits UIReload once, outside the columns, and lets every link be followed", () => {
    render(<Footer />);
    const credit = screen.getByRole("link", { name: PROJECTS.uireload.name });

    expect(credit).toHaveAttribute("href", PROJECTS.uireload.url);
    expect(credit.parentElement).toHaveTextContent("Built with UIReload");
    expect(
      screen.getByRole("navigation", { name: "Footer" }),
    ).not.toContainElement(credit);
    expect(projectLinks()).toHaveLength(FOOTER_PROJECTS.length + 1);
    for (const link of projectLinks()) expect(link).not.toHaveAttribute("rel");
  });

  it("keeps the compact footer free of project links", () => {
    render(<Footer variant="compact" />);
    expect(projectLinks()).toHaveLength(0);
    expect(screen.queryByText("More from Pradeep")).not.toBeInTheDocument();
    expect(screen.queryByText(/Built with/)).not.toBeInTheDocument();
  });
});
