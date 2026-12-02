import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { routing } from "./src/i18n/routing";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  turbopack: {},
  async rewrites() {
    return {
      // Each page's markdown twin for LLMs: /en/studio.md is served by
      // src/app/md/[locale]/[[...path]] as /md/en/studio, /en.md as /md/en.
      beforeFiles: [
        {
          source: `/:locale(${routing.locales.join("|")})/:path*\\.md`,
          destination: "/md/:locale/:path*",
        },
      ],
    };
  },
};

export default withNextIntl(nextConfig);
