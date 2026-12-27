// The layer order has to reach the browser before any other style does.
import "./layers.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import SiteFrame from "@/components/Navigation/SiteFrame/SiteFrame";
import { CommandPaletteProvider } from "@/components/CommandPalette/CommandPaletteProvider";
import ScrollToTop from "@/components/ScrollToTop/ScrollToTop";
import { CurrencyProvider } from "@/contexts/currency";
import { AuthProvider } from "@/contexts/authContext";
import AccountThemeSync from "@/components/ThemeToggle/AccountThemeSync";
import { colorSchemeScript } from "uireload/color-scheme-script";
import { COLOUR_SCHEME_STORAGE_KEY } from "@/components/ThemeToggle/theme";
import CanonicalTag from "@/components/System/CanonicalTag/CanonicalTag";
import { inter, manrope } from "./fonts";

export const viewport: Viewport = {
  themeColor: "#0a1511",
  // Draw to the edges of a phone with a notch; the layout keeps clear of them with safe-area insets.
  viewportFit: "cover",
  // The keyboard shortens the page, so that the buttons of a full-screen dialog stay above it.
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.PROD_URL ?? "http://localhost:3500"),
  title: "MoneyReload - SIP, Mortgage, FD, CD, Loan & Financial Calculators",
  description:
    "Free financial tools like SIP calculator, mortgage calculator, personal loan calculator, certificate of deposit (CD) calculator, and income tax estimator for users in the all over the world including US, UK, and EU.",
  keywords:
    "MoneyReload, Money Reload, SIP Calculator, Mortgage Calculator, Loan Calculator, CD Calculator, Certificate of Deposit, Income Tax Estimator, Mutual Fund, ETF, Index Fund, Financial Tools, US Finance, UK Finance, EU Finance, Investment Calculators",
  authors: [{ name: "Pradeep Jadhav" }],
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
  // How it opens from the home screen of an iPhone: on its own, without Safari's bars.
  appleWebApp: { capable: true, title: "MoneyReload", statusBarStyle: "black" },
  openGraph: {
    type: "website",
    title: "MoneyReload",
    siteName: "MoneyReload",
    url: process.env.PROD_URL,
    images: [`${process.env.PROD_URL}/thumbnail.webp`],
    description:
      "Finance tools like SIP, mortgage, loan, tax, FD and CD calculators to optimize personal investments for all countries the US, UK, and EU.",
  },
  twitter: {
    card: "summary_large_image",
    title: "MoneyReload - SIP, Mortgage, CDs, Loans, Tax Tools",
    images: [`${process.env.PROD_URL}/thumbnail.webp`],
    description:
      "Free investment and tax planning calculators for SIPs, mortgages, CD, loans, FD, RD and more.",
  },
  alternates: {
    canonical: process.env.PROD_URL,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.className} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Google Analytics */}
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-GWRNM1EMVX"
        ></Script>
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag() { dataLayer.push(arguments); }
              gtag('js', new Date());
              gtag('config', 'G-GWRNM1EMVX');
            `,
          }}
        />

        {/* Colour scheme: set before first paint, from the saved choice or the device */}
        <script
          dangerouslySetInnerHTML={{
            __html: colorSchemeScript({ storageKey: COLOUR_SCHEME_STORAGE_KEY }),
          }}
        />

        {/* Canonical URL */}
        <CanonicalTag />

        {/* Web Manifest */}
        <link rel="manifest" href="/manifest.json" />

        <link rel="icon" href="/favicon-v2.ico" />
        <link rel="shortcut icon" href="/favicon-v2.ico" />

        {/* JSON-LD Schema */}
        <Script
          id="json-ld-website"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "MoneyReload",
              url: process.env.PROD_URL,
              alternateName: ["Money Reload"],
            }),
          }}
        />

        <Script
          id="json-ld-webpage"
          type="application/ld+json"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: "MoneyReload",
              alternateName: ["Money Reload"],
              description:
                "Free online finance calculators for SIPs, mortgages, loans, CDs (Certificates of Deposit), and income tax planning.",
              url: process.env.PROD_URL,
              primaryImageOfPage: {
                "@type": "ImageObject",
                url: `${process.env.PROD_URL}/thumbnail.webp`,
              },
            }),
          }}
        />
      </head>
      <body>
        <CurrencyProvider>
          <AuthProvider>
            <AccountThemeSync />
            <CommandPaletteProvider>
              <SiteFrame>{children}</SiteFrame>
              <ScrollToTop />
            </CommandPaletteProvider>
          </AuthProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
