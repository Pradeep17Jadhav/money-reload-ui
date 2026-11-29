import { readFileSync } from "node:fs";
import path from "node:path";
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

describe("the table caption", () => {
  it("is in the document, hidden from view", () => {
    renderTable([{ id: "1", lender: "Bank" }]);

    /*
     * A caption is the table's accessible name, and nothing else on these screens names the
     * table. It stays in the DOM for that reason alone - the visible version was the resource
     * name in grey text above the headers, repeating the page and costing a line of height.
     */
    const caption = screen.getByText("loan");

    expect(caption.tagName).toBe("CAPTION");
    expect(caption.closest("table")).toBe(screen.getByTestId("records-table"));
  });

  it("keeps the caption when a screen reader walks the rows", () => {
    renderTable([{ id: "1", lender: "Bank" }]);

    // Same string the row buttons use, so the table and its actions agree on what this is.
    expect(screen.getByText("loan")).toBeInTheDocument();
    expect(screen.getByLabelText("Edit loan row")).toBeInTheDocument();
  });

  it("does not render at all when there is nothing to caption", () => {
    renderTable([]);

    // With no table there is nothing to name, and the empty message says it all.
    expect(screen.queryByText("loan")).toBeNull();
    expect(screen.getByTestId("records-empty")).toHaveTextContent("No loans yet");
  });
});

describe("the narrow-screen record cards", () => {
  const CARD_COLUMNS: TableColumn<Loan>[] = [
    { key: "lender", header: "Lender", render: (loan) => loan.lender },
    { key: "city", header: "City", render: () => "Pune" },
  ];

  it("labels every cell so it can be read as a field/value pair when the table stacks", () => {
    render(
      <RecordTable
        columns={CARD_COLUMNS}
        items={[{ id: "1", lender: "Bank" }]}
        getId={(loan) => loan.id}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        emptyMessage="No loans yet"
        caption="loan"
      />
    );

    const row = screen.getByTestId("records-row-1");
    expect([...row.querySelectorAll("td")].map((cell) => cell.getAttribute("data-label"))).toEqual([
      "Lender",
      "City",
      "Actions",
    ]);
    // The header row stays in the DOM for assistive technology even though CSS hides it visually.
    expect(
      [...row.closest("table")!.querySelectorAll("thead th")].map((cell) => cell.textContent)
    ).toEqual(["Lender", "City", "Actions"]);
    // Explicit roles keep table semantics when the phone layout changes `display` to block/grid.
    expect(screen.getByRole("table")).toHaveAttribute("role", "table");
    expect(screen.getAllByRole("row")).toHaveLength(2);
    expect(screen.getAllByRole("cell")).toHaveLength(3);
  });

  it("reflows rows into labelled cards instead of a sideways-scrolling table", () => {
    const css = readFileSync(path.join(__dirname, "RecordTable.module.css"), "utf8");

    expect(css).toMatch(/@media\s*\(max-width:\s*700px\)/);
    expect(css).toMatch(/\.table\s+thead\s*\{[^}]*display:\s*none/);
    expect(css).toMatch(/content:\s*attr\(data-label\)/);
    expect(css).toMatch(/grid-template-columns:\s*repeat\(auto-fit/);
    expect(css).toMatch(/\.wrapper\s*\{[^}]*overflow-x:\s*visible/);
  });
});