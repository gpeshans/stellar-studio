import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { routing } from "./src/i18n/routing";

const withNextIntl = createNextIntlPlugin();

const locales = routing.locales.join("|");

const nextConfig: NextConfig = {
  turbopack: {},
  async redirects() {
    return [
      // The Services page became "What we do" on About (/studio) in the 2026
      // redesign; Architecture and Interiors keep their own pages under it.
      // A #service anchor carries over: each service on About has that id.
      { source: `/:locale(${locales})/services`, destination: "/:locale/studio", permanent: true },
      { source: `/:locale(${locales})/services.md`, destination: "/:locale/studio.md", permanent: true },
    ];
  },
  async rewrites() {
    return {
      // Each page's markdown twin for LLMs: /en/studio.md is served by
      // src/app/md/[locale]/[[...path]] as /md/en/studio, /en.md as /md/en.
      beforeFiles: [
        {
          source: `/:locale(${locales})/:path*\\.md`,
          destination: "/md/:locale/:path*",
        },
      ],
    };
  },
};

export default withNextIntl(nextConfig);
