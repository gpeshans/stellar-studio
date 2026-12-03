import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "mk", "sq"],
  defaultLocale: "mk",
  localePrefix: "always",
  // The bare domain always opens in Macedonian, whatever the browser's
  // language. The others are in the language dropdown at the foot of every page.
  localeDetection: false,
  // Each page lists its other languages in <head> (pageAlternates in
  // src/lib/metadata.ts), so the middleware doesn't repeat it in a Link header.
  alternateLinks: false,
});
