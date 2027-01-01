# Search engines (SEO)

This file is for how search engines find MoneyReload's pages, and what each new page or address has to bring.
Read it before you add, rename or remove a page, and before you change a title, a description or a guide.

## What there is

| Part | Where (file) | By itself? (automatic, or written by hand) |
| --- | --- | --- |
| Address of the site | `constants/site.json` (`address`), read through `constants/site.ts` (`SITE_URL`) | Written by hand, once |
| How the HTML of each page is made | Next.js App Router: `app/**/page.tsx` (server components) with `"use client"` parts. Static pages are built with `npm run build` | Automatic (Next.js prerenders static routes) |
| Title and description | Root: `app/layout.tsx`. Per page: `pageMetadata` in `helpers/seo.ts`, or `engineMetadata` in `components/Calculators/EnginePage.tsx`; blog posts: `generateMetadata` in `app/blog/[blogUrl]/page.tsx` | Written by hand (blog: read from each post's front matter) |
| Canonical link and share tags | `pageMetadata` in `helpers/seo.ts` (canonical, Open Graph, Twitter). Root `app/layout.tsx` (site-wide Open Graph) | Automatic once `pageMetadata` is used |
| Structured data | `helpers/seo.ts` (`toolJsonLd`, `breadcrumbJsonLd`), rendered by `components/System/ToolJsonLd/ToolJsonLd.tsx`; WebSite and WebPage in `app/layout.tsx` | Automatic on the pages that render `ToolJsonLd` |
| `sitemap.xml` and `robots.txt` | `next-sitemap.config.js`, `pages-meta.json`, run by `postbuild` | Automatic at build; the public list is written by hand |
| Helpful text or guides | `components/Calculator/ToolGuide/` and `app/<tool>/guide.ts` | Written by hand |
| Breadcrumbs | Visible: `ToolGuide.tsx`, on the 18 pages that have a guide. Structured data: `breadcrumbJsonLd` on the 25 calculator pages | Automatic once the guide or `ToolJsonLd` is rendered |
| Share picture | `public/thumbnail.webp` (`SHARE_IMAGE` in `helpers/seo.ts`); blog posts may set their own `image` | Written by hand |
| Redirects and headers | `trailingSlash: true` and the `headers()` list in `next.config.ts` | Automatic for redirects; headers are written by hand |
| 404 page | `app/not-found.tsx` (real 404 with `robots: noindex`) | Automatic for unknown addresses |
| Pages kept out of search | Each signed-in or private page sets `robots: { index: false, follow: false }` in its metadata; `helpers/privatePages.test.ts` lists them. They are left out of the sitemap and are not blocked in `robots.txt`, so a crawler can read the `noindex` tag | Written by hand |

Structured data by page:
- **WebSite and WebPage:** every page, from `app/layout.tsx`.
- **WebApplication and BreadcrumbList:** the 25 calculator pages. Those are the 17 engine calculators (through `components/Calculators/EnginePage.tsx`) and the 8 pages `fd-calculator`, `income-tax-calculator`, `loan-emi-calculator`, `lumpsum-calculator`, `mortgage-calculator`, `personal-loan-calculator`, `rd-calculator` and `sip-calculator`.

## Rules for every page

1. All text is in the HTML before JavaScript runs. Closed accordions are fine, but never `lazy`.
2. Title: its own, at most 60 characters with the site name, search words first.
3. Description: its own, one or two sentences, at most 160 characters.
4. One h1, then h2 and h3 in order.
5. Address: short, lower case, hyphens, one form only, and it stays forever.
6. Real links; every public page can be reached from the home page, menu or footer.
7. True and useful. No keyword lists, no text repeated on many pages.
8. The same for everybody, search engines included.
9. Fast, within this project's size limits.
10. The feature comes first: text for search engines never moves, covers or scrolls something in use.

## A new tool, feature or product: the main kind of page here

1. **Address.** Pick a short lower-case address with hyphens, for example `/fd-calculator`. Create `app/<address>/page.tsx`. The address is written as `path` in `pageMetadata`, and again as a key in `pages-meta.json` (step 5).
2. **Title and description.** In `page.tsx` write `const title` (at most 60 characters, for example "FD Calculator: Fixed Deposit Maturity | MoneyReload") and `const description` (one or two sentences, at most 160 characters). Export `metadata = pageMetadata({ path, title, description })` from `helpers/seo.ts`.
3. **Tool and structured data.** Put the calculator in its own folder (`app/<address>/<Name>Page.tsx`, as the other tools do). Wrap the page so that it renders `<ToolJsonLd path name description />` from `components/System/ToolJsonLd/ToolJsonLd.tsx`. For an engine calculator, add its content to `components/Calculators/content.ts` and use `EnginePage`, which renders `ToolJsonLd` itself.
4. **Guide.** Create `app/<address>/guide.ts` with a `ToolGuideContent` (`components/Calculator/ToolGuide/types.ts`):
   - `howToHeading`: a "How to ..." heading in the words people search for, about 40 to 60 characters.
   - `steps`: 3 to 4 short steps, one sentence each.
   - `limits`: the formats and limits, one line each, taken from the real fields and limits in the code.
   - `faqs`: 6 to 8 questions and answers. Every answer is specific to this tool and true for its code. Answers are not repeated across tools.
   - `related`: 3 to 4 tools from `constants/calculatorCatalog.ts`. Add a link back from each of those guides.
   Pass it to the page: `guide={guide}` for `EnginePage`, or `guide={...}` on `CalculatorPageShell` with a `toolId` and a `ToolGuide` (see `app/sip-calculator/SIPPage.tsx`). The guide is removed as soon as someone uses the tool.
5. **Sitemap.** Add the address to `pages-meta.json` with its date. Without it, the page is not in the sitemap (`PUBLIC_EXTRA` in `next-sitemap.config.js` holds the only exceptions).
6. **Catalog and links.** Add the calculator to `constants/calculatorCatalog.ts`, so that the hub, the menus and `RelatedCalculators` link to it.
7. **Tests.** Add the page to the list in `helpers/seo.test.ts` (titles, descriptions, canonical, share tags). Add the guide to the `GUIDES` list in `components/Calculator/ToolGuide/guideContent.test.ts`.
8. **Changelog.** Add a line under the date it goes live in `CHANGELOG.md`.
9. **Then, by itself:** `npm run build` prerenders the page and `postbuild` writes `public/sitemap.xml`, `public/sitemap-0.xml` and `public/robots.txt`. The address is in the sitemap and the canonical link points to it.

## Other new pages

- **Content page (about, legal, blog post).** Add it under `app/<address>/page.tsx` with `pageMetadata`. Add it to `pages-meta.json`. Its text is plain, specific and true, and it is linked from the footer or menu. Blog posts go in `content/blogs/<slug>.mdx`. The front matter needs `title`, `description`, `date` and `image`; `author`, `categories` and `labels` are also there. `keywords` is still present in every post but is not to be added to new ones (see Missing).
- **Hub or list page (for example `/calculators`, `/blog`).** Add it under `app/<address>/page.tsx` with `pageMetadata`, and add it to `pages-meta.json`. It must link to the pages it lists.
- **Page that should not be found (sign-in, personal data, admin).** Set `robots: { index: false, follow: false }` in its metadata and add its route to the list in `helpers/privatePages.test.ts`. It is left out of the sitemap and is not blocked in `robots.txt`, because a crawler has to read the `noindex` tag. It must still be guarded by the sign-in (`components/RequireAuth` or `components/RequireAnonymous`).

## Renaming, moving or removing

- **Rename or move a published address.** Change the address only with a permanent redirect (308 from `next.config.ts`'s `redirects()`, which does not exist yet; see Missing). Until then, the old and new addresses both render: leave the old page in place and add a link to the new one. Update `pages-meta.json`, `PUBLIC_EXTRA` or the list in `helpers/privatePages.test.ts`, the catalog, and the guide links in the same change.
- **Remove a page.** Keep it with a permanent redirect to the closest page, or remove it from `pages-meta.json` and the catalog, and delete the files in the same change. Do not leave it reachable and unlisted.
- **Move to another domain.** Change `SITE_ADDRESS` in `constants/site.json` only. Canonical links, Open Graph, the sitemap and the structured data all follow it. Redirects from the old domain are not in this project (see Missing).
- **Change a feature.** Correct its titles, descriptions, guide and FAQ in the same change. A guide answer that no longer matches the code is worse than no guide.

## What we leave out, and why

- **Invented ratings and review markup.** The site has no reviews to show, and false ratings break search rules.
- **FAQ and how-to rich results.** Google no longer shows them for this kind of site, so the markup only adds maintenance. The questions are still written for people; they are in the HTML.
- **The keywords tag.** Search engines ignore it, and it is a list that can only repeat words. Existing pages still have one; see Missing.
- **Near-copies of a page for each search word.** Each page has one purpose. Several pages with nearly the same text compete with one another.
- **Outside scripts for search.** The only outside script is Google Analytics in `app/layout.tsx`. No other search tracking or ad scripts are used.

## Checks

| Check | What it looks at |
| --- | --- |
| `helpers/seo.test.ts` | Every page in its list: title at most 60 characters with "MoneyReload", description length, unique titles and descriptions, one canonical address with a trailing slash, share image, and the structured data helpers |
| `components/Calculator/ToolGuide/guideContent.test.ts` | Every guide in its list: 3 to 4 steps, 6 to 8 questions, 3 to 4 related tools that exist in the catalog, unique questions and answers, no "rating" text |
| `components/Calculator/ToolGuide/ToolGuide.test.tsx` | Answers are in the HTML with the first question open; a typed or clicked use removes the guide and leaves the tool in place; opening a question does not; the footer button opens the guide in a dialog |
| `npm run build` | Every static route is prerendered; `tsc` checks the metadata types; `postbuild` writes the sitemap and robots.txt |
| `npx tsc --noEmit` | Types of metadata, guides and structured data |
| `helpers/privatePages.test.ts` | Every signed-in or private route sets `robots: { index: false }` in its page; `robots.txt` does not block them |
| `npm run check:320` (not in `npm test`; needs `npm run start` running) | Every public page from the built sitemap, at 320 px wide, does not scroll sideways |
| `scripts/check-size.mjs` (runs in `postbuild`) | Gzipped sizes of the built files: largest JS chunk at most 160 KB, all JS at most 2,400 KB, all CSS at most 160 KB. Fails the build when over. It measures the whole site, not each page |

Nothing checks: that a new page is added to the test list or to `pages-meta.json`; that blog post titles and descriptions are within the limits; that every route is either public or on the private list; the security headers on a live site; and the live sitemap, redirects and 404 page after a deploy.

After publishing, by hand:
1. Look for the new page in the live sitemap at `https://moneyreload.pradeepjadhav.com/sitemap.xml`.
2. Check its title, its canonical link and the old addresses, which must redirect or show the same page.
3. Request indexing in Google Search Console.
4. After two to four weeks, use the "Performance" report to improve titles and questions.

## Missing

- A guide for income tax (its page has JSON-LD but no guide).
- Redirects in `next.config.ts` for any old address; the project has none.
- Tests that cover blog posts, and a test that every route is public or private.
- A `keywords` tag is still set in `app/layout.tsx` and on some pages (`pageMetadata` does not set one).
- Hreflang: not needed, the site is in English only (`<html lang="en">`).
