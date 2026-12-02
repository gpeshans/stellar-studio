import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { PAGE_PATHS, pageMarkdown } from "@/lib/llms";
import { pageUrl, SITE_URL } from "@/lib/metadata";

// Every page's markdown twin for LLMs and agents. next.config.ts rewrites
// /en/studio.md here as /md/en/studio (and /en.md as /md/en). Built at build
// time, like the pages.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PAGE_PATHS.map((path) => ({ locale, path: path.split("/").filter(Boolean) }))
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; path?: string[] }> }
) {
  const { locale, path = [] } = await params;
  const pagePath = path.map((segment) => `/${segment}`).join("");
  const markdown = hasLocale(routing.locales, locale)
    ? await pageMarkdown(locale, pagePath)
    : null;
  if (!markdown) return new Response("Not found\n", { status: 404 });

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // Search engines should index the page itself, not this copy of it.
      Link: `<${pageUrl(locale, pagePath)}>; rel="canonical", <${SITE_URL}/llms.txt>; rel="describedby"`,
    },
  });
}
