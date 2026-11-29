import { screen, waitFor } from "@testing-library/react";
import { renderPageWithProviders } from "@/tests/utils/renderPageWithProviders";
import Page from "@/app/addBlog/page";

describe("Add blog helper page", () => {
  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("offers a title field and keeps Generate disabled until a title is entered", async () => {
    const { user } = await renderPageWithProviders(Page);

    const generate = screen.getByRole("button", {
      name: /generate & copy/i,
    });
    expect(generate).toBeDisabled();
    expect(screen.getByPlaceholderText("Write your prompt here...")).toHaveValue("");

    await user.type(screen.getByRole("textbox", { name: "Title" }), "Compound interest");
    expect(generate).toBeEnabled();
  });

  it("fills the prompt from the title and copies it to the clipboard", async () => {
    const { user } = await renderPageWithProviders(Page);
    // userEvent installs its own clipboard during setup, so spy on the installed one.
    const writeText = jest
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValue(undefined);

    await user.type(screen.getByRole("textbox", { name: "Title" }), "Compound interest");
    await user.click(screen.getByRole("button", { name: /generate & copy/i }));

    await waitFor(() => {
      const prompt = screen.getByPlaceholderText(
        "Write your prompt here..."
      ) as HTMLTextAreaElement;
      expect(prompt.value).toContain("Topic: Compound interest");
      expect(prompt.value).toContain("At least 1200 words");
    });
    expect(writeText).toHaveBeenCalledTimes(1);
  });
});
