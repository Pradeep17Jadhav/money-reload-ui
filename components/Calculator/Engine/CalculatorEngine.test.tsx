import { fireEvent, render, screen } from "@testing-library/react";
import CalculatorEngine from "./CalculatorEngine";
import type { CalculatorDefinition } from "./types";

jest.mock("@/contexts/currency", () => ({
  useCurrency: () => ({
    currency: "INR",
    isINR: true,
    currencySymbol: "₹",
    locale: "en-IN",
    formatAmount: (amount: number) => `₹${Math.round(amount)}`,
  }),
}));

const doubler: CalculatorDefinition = {
  id: "doubler",
  inputsTitle: "Inputs",
  fields: [
    {
      kind: "number",
      key: "amount",
      label: "Amount",
      unit: "money",
      min: 0,
      max: 1000,
      step: 10,
      default: 100,
      chips: [200, 500],
    },
    { kind: "toggle", key: "triple", label: "Triple instead", default: false },
    {
      kind: "number",
      key: "bonus",
      label: "Bonus",
      unit: "count",
      min: 0,
      max: 10,
      step: 1,
      default: 1,
      showWhen: { key: "triple", equals: true },
    },
  ],
  compute: (values) => {
    const amount = Number(values.amount);
    if (amount <= 0) return { error: "Enter an amount to see the result." };
    const factor = values.triple ? 3 : 2;
    const bonus = values.triple ? Number(values.bonus) : 0;
    return {
      headline: {
        label: "Result",
        value: amount * factor + bonus,
        format: "money",
      },
      stats: [{ label: "Factor", value: `${factor}×` }],
      table: {
        title: "Rows",
        rowHeader: "Step",
        columns: [{ key: "value", label: "Value" }],
        rows: [{ label: "Step 1", value: amount }],
      },
    };
  },
};

const headline = () => screen.getByTestId("result-banner");

describe("CalculatorEngine", () => {
  it("renders the inputs and the answer from the defaults", () => {
    render(<CalculatorEngine definition={doubler} />);

    expect(screen.getByRole("heading", { name: "Inputs" })).toBeInTheDocument();
    expect(headline()).toHaveTextContent("₹200");
    expect(headline()).toHaveTextContent("2×");
    expect(screen.getByRole("table")).toHaveTextContent("Step 1");
  });

  it("recomputes when a chip is picked", () => {
    render(<CalculatorEngine definition={doubler} />);

    fireEvent.click(screen.getByRole("button", { name: "500" }));

    expect(headline()).toHaveTextContent("₹1000");
  });

  it("shows a dependent field only while its toggle is on", () => {
    render(<CalculatorEngine definition={doubler} />);
    expect(screen.queryByLabelText("Bonus")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("switch", { name: /Triple instead/ }));

    expect(screen.getByLabelText("Bonus")).toBeInTheDocument();
    expect(headline()).toHaveTextContent("₹301");
  });

  it("never takes an amount above the field's maximum", () => {
    render(<CalculatorEngine definition={doubler} />);

    fireEvent.change(screen.getByLabelText("Amount"), {
      target: { value: "5000" },
    });

    expect(screen.getByLabelText("Amount")).toHaveValue("₹1000");
    expect(headline()).toHaveTextContent("₹2000");
  });

  it("explains, rather than answers, when the inputs cannot give a result", () => {
    render(<CalculatorEngine definition={doubler} />);

    fireEvent.change(screen.getByLabelText("Amount"), {
      target: { value: "0" },
    });

    expect(screen.getByRole("alert")).toHaveTextContent("Enter an amount");
    expect(screen.queryByTestId("result-banner")).not.toBeInTheDocument();
  });
});
