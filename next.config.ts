import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  // One address form: /sip-calculator is redirected to /sip-calculator/.
  trailingSlash: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Addresses that were published and have since moved or been removed. Permanent (308), so
  // visitors and search engines move to the page that replaced them. See docs/seo.md.
  async redirects() {
    return [
      { source: "/income-tax", destination: "/income-tax-calculator/", permanent: true },
      { source: "/banks", destination: "/bankAccounts/", permanent: true },
      { source: "/dues", destination: "/tasks/", permanent: true },
      { source: "/recurringDues", destination: "/recurringItems/", permanent: true },
      { source: "/recurring/:recurrenceId", destination: "/recurringItems/", permanent: true },
      { source: "/recurring/:recurrenceId/edit", destination: "/recurringItems/", permanent: true },
      { source: "/recurringItems/new", destination: "/recurringItems/", permanent: true },
      { source: "/goal-planner", destination: "/calculators/", permanent: true },
      { source: "/simple-interest-calculator", destination: "/calculators/", permanent: true },
    ];
  },
};

export default nextConfig;
