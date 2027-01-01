import type { Metadata } from "next";
import { SITE_URL } from "@/constants/site";

export const SITE_NAME = "MoneyReload";

/** Share image for every public page (Open Graph and Twitter). */
export const SHARE_IMAGE = `${SITE_URL}/thumbnail.webp`;

/**
 * The one address form for a page: a trailing slash (next.config redirects the bare form to it).
 * The home page is "/".
 */
export const pageAddress = (path: string): string =>
  path === "/" ? "/" : `${path.replace(/\/+$/, "")}/`;

/** Metadata for a public page: title, description, canonical link and Open Graph/Twitter tags. */
export const pageMetadata = ({
  path,
  title,
  description,
}: {
  path: string;
  title: string;
  description: string;
}): Metadata => {
  const url = pageAddress(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [SHARE_IMAGE],
    },
  };
};

type Crumb = { name: string; path: string };

/** schema.org BreadcrumbList: Home, then the section, then the page itself. */
export const breadcrumbJsonLd = (crumbs: Crumb[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: `${SITE_URL}${pageAddress(crumb.path)}`,
  })),
});

/**
 * schema.org WebApplication for a free online calculator. Only facts about the tool go in:
 * no ratings, no reviews, no FAQ markup.
 */
export const toolJsonLd = ({
  path,
  name,
  description,
}: {
  path: string;
  name: string;
  description: string;
}) => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name,
  description,
  url: `${SITE_URL}${pageAddress(path)}`,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
});
