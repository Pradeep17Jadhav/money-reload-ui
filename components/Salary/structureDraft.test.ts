import {
  draftOfStructure,
  emptyStructureDraft,
  lineDraft,
  structureErrors,
  structureOfDraft,
} from "./structureDraft";
import type { StructureDraft } from "./structureDraft";

const draft = (overrides: Partial<StructureDraft> = {}): StructureDraft => ({
  ...emptyStructureDraft(),
  earnings: [
    { ...lineDraft("basic" as const), amount: "50,000" },
    { ...lineDraft("hra" as const), amount: "20000" },
    { ...lineDraft("other" as const), label: " Shift ", amount: "1500.50" },
    lineDraft("medical" as const),
  ],
  ...overrides,
});

describe("structureOfDraft", () => {
  it("reads rupees into paise and leaves empty lines out", () => {
    expect(structureOfDraft(draft()).earnings).toEqual([
      { kind: "basic", label: null, amount: 5_000_000 },
      { kind: "hra", label: null, amount: 2_000_000 },
      { kind: "other", label: "Shift", amount: 150_050 },
    ]);
  });

  it("follows 12% of basic pay until the PF is typed", () => {
    expect(structureOfDraft(draft()).employeePf).toBe(600_000);
    expect(structureOfDraft(draft({ employeePf: "1800" })).employeePf).toBe(180_000);
    expect(structureOfDraft(draft({ employeePf: "" })).employeePf).toBe(0);
  });

  it("leaves the employer's shares to the server unless they are typed", () => {
    expect(structureOfDraft(draft()).employerPf).toBeNull();
    expect(structureOfDraft(draft({ employerPension: "0" })).employerPension).toBe(0);
  });

  it("survives a round trip through a saved structure", () => {
    const structure = structureOfDraft(
      draft({ employeePf: "1800", voluntaryPf: "500", employerPf: "550", isPensionMember: false }),
    );
    expect(structureOfDraft(draftOfStructure(structure))).toEqual(structure);
    expect(draftOfStructure(structure).employeePf).toBe("1800");
    expect(draftOfStructure(structureOfDraft(draft())).employeePf).toBeNull();
  });
});

describe("structureErrors", () => {
  it("passes a filled draft", () => {
    expect(structureErrors(draft())).toEqual({});
  });

  it("names the line or the field that is not an amount", () => {
    const wrong = draft({ voluntaryPf: "abc" });
    wrong.earnings[1].amount = "20k";
    expect(Object.keys(structureErrors(wrong)).sort()).toEqual(
      [wrong.earnings[1].key, "voluntaryPf"].sort(),
    );
  });

  it("asks for a salary, and refuses deductions that are more than it", () => {
    const empty = emptyStructureDraft();
    expect(structureErrors(empty)[empty.earnings[0].key]).toMatch(/at least one/);
    expect(structureErrors(draft({ employeePf: "90000" })).structure).toMatch(/more than/);
  });
});
