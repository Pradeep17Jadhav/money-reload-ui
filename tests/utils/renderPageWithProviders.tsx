import { createElement, type ReactElement, type ReactNode } from "react";
import { render, type RenderResult } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider } from "@/contexts/authContext";
import { ThemeProvider } from "@/contexts/themeContext";
import { CurrencyContext, type Currency } from "@/contexts/currency";
import { formatAmount } from "@/helpers/price";

type PageComponent = () => ReactElement | Promise<ReactElement>;

type Props = {
  children: ReactNode;
  currency: Currency;
};

type Options = {
  /** Defaults to INR; pass another code only when a suite needs it. */
  currency?: Currency;
};

/**
 * One wrapper for every page-level suite. It supplies the two context providers a
 * page can assume from `app/layout.tsx`:
 *
 * - `AuthProvider` with an empty session store, so `useAuth` (and the saved-loan /
 *   saved-tax providers built on it) initialise as anonymous and make no requests;
 * - a deterministic currency value, so pages never reach `CurrencyProvider`'s
 *   geolocation fetch on mount.
 *
 * Server pages are async functions: they are awaited *before* rendering, exactly as
 * Next does. Client pages are ordinary components and must be rendered by React so
 * their hooks get a dispatcher — calling them directly is what produced the old
 * "Cannot read properties of null (reading 'useState')" failure.
 */
const Providers = ({ children, currency }: Props) => {
  const locale = "en-IN";
  const currencySymbol = "₹";
  return (
    <AuthProvider>
      <ThemeProvider>
      <CurrencyContext.Provider
        value={{
          currency,
          currencySymbol,
          locale,
          isINR: currency === "INR",
          setCurrency: () => {},
          formatAmount: (amount, decimals, showSymbol) =>
            formatAmount(amount, locale, currency, decimals, showSymbol),
        }}
      >
        {children}
      </CurrencyContext.Provider>
      </ThemeProvider>
    </AuthProvider>
  );
};

const isAsyncPage = (Page: PageComponent) =>
  Page.constructor && Page.constructor.name === "AsyncFunction";

export const renderPageWithProviders = async (
  Page: PageComponent,
  options: Options = {}
): Promise<RenderResult & { user: ReturnType<typeof userEvent.setup> }> => {
  const user = userEvent.setup({ skipHover: true });
  const page = isAsyncPage(Page) ? await Page() : createElement(Page);

  return {
    user,
    ...render(
      <Providers currency={options.currency ?? "INR"}>{page}</Providers>
    ),
  };
};
