/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const pagesMeta = require("./pages-meta.json");
const { address } = require("./constants/site.json");

const SITE_URL = `https://${address}`;

/**
 * Public addresses. Everything else (signed-in pages, login, registration, the add-blog tool)
 * is left out of the sitemap and disallowed in robots.txt.
 */
const PUBLIC_EXTRA = ["/", "/blog", "/fd-calculator", "/rd-calculator"];

/** Signed-in and other private addresses: never in the sitemap, disallowed for crawlers. */
const PRIVATE_PATHS = [
  "/addBlog",
  "/bankAccounts",
  "/budgets",
  "/cards",
  "/contacts",
  "/creditCards",
  "/debitCards",
  "/expenses",
  "/fd",
  "/forgot-password",
  "/gold",
  "/goals",
  "/income",
  "/investments",
  "/loans",
  "/login",
  "/merchants",
  "/mutual-funds",
  "/net-worth",
  "/overview",
  "/portfolio",
  "/profile",
  "/provident-fund",
  "/rd",
  "/recurringItems",
  "/register",
  "/salary",
  "/stocks",
  "/subscriptions",
  "/tasks",
  "/transactions",
];

const withSlash = (url) => (url === "/" ? "/" : `${url.replace(/\/+$/, "")}/`);

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  sitemapSize: 5000,
  changefreq: "weekly",
  priority: 0.7,
  trailingSlash: true,
  // Only the addresses listed by additionalPaths below are in the sitemap.
  exclude: ["*"],

  robotsTxtOptions: {
    policies: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS.map(withSlash) },
    ],
  },

  additionalPaths: async (config) => {
    const blogDir = path.join(process.cwd(), "content/blogs");
    const blogFiles = fs.existsSync(blogDir) ? fs.readdirSync(blogDir) : [];

    const blogPaths = blogFiles.map((file) => `/blog/${file.replace(/\.mdx$/, "")}`);
    const staticPaths = Object.keys(pagesMeta);
    const allPaths = [...new Set(["/", ...PUBLIC_EXTRA, ...staticPaths, ...blogPaths])];

    const entries = allPaths.map((url) => {
      let priority = 0.8;
      let lastmod = new Date().toISOString();

      if (url === "/") {
        priority = 1.0;
      } else if (url.startsWith("/blog/")) {
        const blogFilePath = path.join(blogDir, `${url.replace("/blog/", "")}.mdx`);
        if (fs.existsSync(blogFilePath)) {
          const { data } = matter(fs.readFileSync(blogFilePath, "utf-8"));
          if (data.date) lastmod = new Date(data.date).toISOString();
        }
      } else if (pagesMeta[url]) {
        lastmod = new Date(pagesMeta[url]).toISOString();
        priority = 0.6;
      }

      return {
        loc: withSlash(url),
        changefreq: config.changefreq,
        priority,
        lastmod,
      };
    });

    return entries.sort((a, b) => a.loc.localeCompare(b.loc));
  },
};
