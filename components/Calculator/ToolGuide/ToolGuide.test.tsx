import { fireEvent, render, screen, within } from "@testing-library/react";
import ToolGuide from "./ToolGuide";
import type { ToolGuideContent } from "./types";

const guide: ToolGuideContent = {
  name: "Test Tool",
  path: "/test-tool",
  howToHeading: "How to test the tool",
  steps: ["Type the amount.", "Read the result.", "Change the rate."],
  limits: ["Amount: up to 10."],
  faqs: [
    { question: "First question?", answer: "First answer text." },
    { question: "Second question?", answer: "Second answer text." },
    { question: "Third question?", answer: "Third answer text." },
  ],
  related: [
    { path: "/a", label: "Tool A" },
    { path: "/b", label: "Tool B" },
    { path: "/c", label: "Tool C" },
  ],
};

const renderWithTool = () =>
  render(
    <>
      <div id="tool-under-test">
        <input aria-label="Amount" />
        <button type="button">Calculate</button>
      </div>
      <ToolGuide toolId="tool-under-test" guide={guide} />
    </>,
  );

describe("ToolGuide", () => {
  it("shows the how-to heading, steps, limits and related tools", () => {
    renderWithTool();

    expect(screen.getByRole("heading", { name: guide.howToHeading })).toBeInTheDocument();
    guide.steps.forEach((step) => expect(screen.getByText(step)).toBeInTheDocument());
    expect(screen.getByText(guide.limits[0])).toBeInTheDocument();

    const related = screen.getByRole("navigation", { name: "Related calculators" });
    expect(within(related).getAllByRole("link")).toHaveLength(3);
  });

  it("puts every answer in the HTML, with the first question open", () => {
    const { container } = renderWithTool();

    guide.faqs.forEach((faq) => expect(container.innerHTML).toContain(faq.answer));

    const first = screen.getByRole("button", { name: guide.faqs[0].question });
    expect(first).toHaveAttribute("aria-expanded", "true");
    const second = screen.getByRole("button", { name: guide.faqs[1].question });
    expect(second).toHaveAttribute("aria-expanded", "false");
  });

  it("removes itself when the tool is typed in, and leaves the tool in place", () => {
    renderWithTool();
    const tool = document.getElementById("tool-under-test");

    fireEvent.change(screen.getByLabelText("Amount"), { target: { value: "5" } });

    expect(screen.queryByRole("heading", { name: guide.howToHeading })).not.toBeInTheDocument();
    expect(document.getElementById("tool-under-test")).toBe(tool);
    expect(screen.getByRole("button", { name: "Calculate" })).toBeInTheDocument();
  });

  it("removes itself when the tool is clicked", () => {
    renderWithTool();

    fireEvent.pointerDown(screen.getByRole("button", { name: "Calculate" }));

    expect(screen.queryByRole("heading", { name: guide.howToHeading })).not.toBeInTheDocument();
  });

  it("stays when a question is opened, because opening a question is not use", () => {
    renderWithTool();

    fireEvent.click(screen.getByRole("button", { name: guide.faqs[1].question }));

    expect(screen.getByRole("heading", { name: guide.howToHeading })).toBeInTheDocument();
  });

  it("offers the guide again in a dialog from the footer button", () => {
    renderWithTool();

    fireEvent.click(screen.getByRole("button", { name: "How to use this tool" }));

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(guide.steps[0])).toBeInTheDocument();
  });
});
