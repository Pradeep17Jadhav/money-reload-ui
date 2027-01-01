import site from "./site.json";

/**
 * The one place the site's address lives. Metadata, canonical links, the sitemap, robots.txt
 * and structured data all read it. `constants/site.json` is shared with next-sitemap.config.js.
 */
export const SITE_ADDRESS = site.address;
export const SITE_URL = `https://${SITE_ADDRESS}`;
