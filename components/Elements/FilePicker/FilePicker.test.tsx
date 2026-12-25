import { fireEvent, render, screen } from "@testing-library/react";
import FilePicker from "./FilePicker";

const pick = (file: File) =>
  fireEvent.change(screen.getByTestId("file"), { target: { files: [file] } });

describe("FilePicker", () => {
  it("hands over the picked file, also when the same one is picked again", () => {
    const onPick = jest.fn();
    render(
      <FilePicker
        accept=".csv"
        onPick={onPick}
        prompt="Choose"
        testId="file"
      />,
    );
    const file = new File(["a"], "holdings.csv", { type: "text/csv" });
    pick(file);
    pick(file);
    expect(onPick).toHaveBeenCalledTimes(2);
    expect(onPick).toHaveBeenLastCalledWith(file);
  });

  it("turns away another kind of file with a message", () => {
    const onPick = jest.fn();
    render(
      <FilePicker
        accept=".csv"
        onPick={onPick}
        prompt="Choose"
        testId="file"
      />,
    );
    pick(new File(["a"], "photo.png", { type: "image/png" }));
    expect(onPick).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("photo.png");
  });
});
