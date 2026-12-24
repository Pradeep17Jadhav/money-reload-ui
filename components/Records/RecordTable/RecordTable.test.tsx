import { render, screen } from "@testing-library/react";

import RecordTable from "@/components/Records/RecordTable/RecordTable";
import type { TableColumn } from "@/components/Records/RecordTable/RecordTable";

type Loan = { id: string; lender: string };

const COLUMNS: TableColumn<Loan>[] = [
  { key: "lender", header: "Lender", render: (loan) => loan.lender },
];

const renderTable = (items: Loan[]) =>
  render(
    <RecordTable
      columns={COLUMNS}
      items={items}
      getId={(loan) => loan.id}
      onEdit={jest.fn()}
      onDelete={jest.fn()}
      emptyMessage="No loans yet"
      caption="loan"
    />
  );

describe("RecordTable", () => {
  it("names the table after the resource, like the buttons in its rows", () => {
    renderTable([{ id: "1", lender: "Bank" }]);

    expect(screen.getByRole("table", { name: "loan" })).toBeInTheDocument();
    expect(screen.getByLabelText("Edit loan row")).toBeInTheDocument();
    expect(screen.getByLabelText("Delete loan row")).toBeInTheDocument();
  });

  it("shows the message in place of an empty table", () => {
    renderTable([]);

    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.getByTestId("records-empty")).toHaveTextContent("No loans yet");
  });

  it("has a row for each record, and turns rows into cards where there is no room", () => {
    renderTable([
      { id: "1", lender: "Bank" },
      { id: "2", lender: "Friend" },
    ]);

    expect(screen.getByTestId("records-row-1")).toHaveTextContent("Bank");
    expect(screen.getByTestId("records-row-2")).toHaveTextContent("Friend");
    expect(
      screen.getAllByRole("columnheader").map((cell) => cell.textContent)
    ).toEqual(["Lender", "Actions"]);
    expect(screen.getByTestId("records-table")).toHaveAttribute("data-narrow", "cards");
  });
});
