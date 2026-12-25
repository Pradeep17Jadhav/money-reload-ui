import { POPULAR_BANKS, findPopularBank } from "@/constants/popularBanks";

/** WCAG contrast of white text on the colour at the start of the card face (82%, the lightest). */
const contrastWithWhite = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = (parseInt(hex.slice(at, at + 2), 16) / 255) * 0.82;

    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
};

describe("bank colours", () => {
  it.each(POPULAR_BANKS.map((bank) => [bank.name, bank.color]))(
    "%s has a colour that white text can be read on",
    (_name, color) => {
      expect(color).toMatch(/^#[0-9a-f]{6}$/);
      expect(contrastWithWhite(color)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each([
    ["Axis Bank", "axis"],
    [" axis bank ", "axis"],
    ["HDFC", "hdfc"],
    ["SBI", "sbi"],
    ["IDFC FIRST Bank", "idfc"],
    ["ICICI Bank Ltd", "icici"],
  ])("finds %s", (name, slug) => {
    expect(findPopularBank(name)?.slug).toBe(slug);
  });

  it.each(["", "Bank", "My Village Bank", "Bank of Nowhere"])(
    "does not guess a bank for %p",
    (name) => {
      expect(findPopularBank(name)).toBeUndefined();
    },
  );
});
