import { render, screen } from "@testing-library/react";

import PhoneCell from "./PhoneCell";

describe("PhoneCell", () => {
  it.each([
    ["a figure by default", undefined, "₹500", "fact"],
    ["the role it is given", "lead", "₹500", "lead"],
    ["an empty running text as hidden", "plain", "-", "hidden"],
    ["an empty figure as it is", "fact", "-", "fact"],
  ] as const)("marks %s", (_, role, text, expected) => {
    render(<PhoneCell role={role}>{text}</PhoneCell>);

    expect(screen.getByText(text)).toHaveAttribute("data-phone", expected);
  });
});
