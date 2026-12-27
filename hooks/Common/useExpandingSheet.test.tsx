import { act, fireEvent, render, screen } from "@testing-library/react";
import { useExpandingSheet } from "./useExpandingSheet";

const Page = ({ isEnabled = true }: { isEnabled?: boolean }) => {
  const { slotRef, sheetRef, isFull, toggle } = useExpandingSheet(isEnabled);

  return (
    <div data-app-shell="">
      <p>calendar</p>
      <nav data-tab-bar="">tabs</nav>
      <div ref={slotRef}>
        <section ref={sheetRef} data-testid="sheet">
          <button onClick={toggle}>{isFull ? "full" : "rest"}</button>
        </section>
      </div>
    </div>
  );
};

const swipe = (element: Element, from: [number, number], to: [number, number]) => {
  const at = ([clientX, clientY]: [number, number]) => ({ touches: [{ clientX, clientY }] });
  fireEvent.touchStart(element, at(from));
  const wasLeftToThePage = fireEvent.touchMove(element, at(to));
  fireEvent.touchEnd(element, { touches: [] });
  act(() => void jest.advanceTimersByTime(400));

  return wasLeftToThePage;
};

beforeEach(() => {
  jest.useFakeTimers();
  window.scrollTo = jest.fn();
});

afterEach(() => jest.useRealTimers());

it("fills the screen on a swipe up anywhere on the page, and goes back on a swipe down", () => {
  render(<Page />);

  expect(swipe(screen.getByText("calendar"), [100, 400], [100, 300])).toBe(false);
  expect(screen.getByRole("button")).toHaveTextContent("full");
  expect(screen.getByTestId("sheet")).toHaveAttribute("data-lifted");

  swipe(screen.getByTestId("sheet"), [100, 300], [100, 420]);
  expect(screen.getByRole("button")).toHaveTextContent("rest");
  expect(screen.getByTestId("sheet")).not.toHaveAttribute("data-lifted");
});

it("leaves a scrolled list, a sideways swipe and the tab bar alone", () => {
  render(<Page />);

  expect(swipe(screen.getByText("calendar"), [200, 400], [100, 390])).toBe(true);
  expect(swipe(screen.getByText("tabs"), [100, 400], [100, 300])).toBe(true);
  expect(screen.getByRole("button")).toHaveTextContent("rest");

  swipe(screen.getByText("calendar"), [100, 400], [100, 300]);
  screen.getByTestId("sheet").scrollTop = 80;
  expect(swipe(screen.getByTestId("sheet"), [100, 300], [100, 420])).toBe(true);
  expect(screen.getByRole("button")).toHaveTextContent("full");
});

it("does nothing on a wide screen", () => {
  render(<Page isEnabled={false} />);

  expect(swipe(screen.getByText("calendar"), [100, 400], [100, 300])).toBe(true);
  expect(screen.getByRole("button")).toHaveTextContent("rest");
});
