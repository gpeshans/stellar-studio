import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Montserrat } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { routing } from "@/i18n/routing";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FooterSwitch from "@/components/FooterSwitch";
import SkipLink from "@/components/SkipLink";
import JsonLd from "@/components/JsonLd";
import {
  NOT_FOUND_TITLE,
  openGraphDefaults,
  siteJsonLd,
  SITE_NAME,
  SITE_URL,
} from "@/lib/metadata";
import "../globals.css";

// The one typeface: Regular for text, Medium for buttons, SemiBold for the
// footer's capitals (the logo is an outlined SVG). A variable font: one file
// per script covers every weight.
const montserrat = Montserrat({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-montserrat",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  // Not a language: the layout shows the English root 404 page, but the
  // metadata still comes from here, so give it that page's title.
  if (!hasLocale(routing.locales, locale)) return { title: NOT_FOUND_TITLE };
  const t = await getTranslations({ locale, namespace: "metadata" });
  const tnf = await getTranslations({ locale, namespace: "notFound" });

  // Each page adds its own canonical and language links (pageAlternates).
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      // Every page sets its own title, the home page included, so the
      // default only shows on the 404 page. (The 404 page can't set its own:
      // it gets no locale, and next-intl would read the headers instead,
      // which breaks static rendering.)
      default: `${tnf("title")} | ${SITE_NAME}`,
      template: `%s | ${SITE_NAME}`,
    },
    description: t("description"),
    openGraph: openGraphDefaults(locale),
    twitter: {
      card: "summary_large_image",
    },
    robots: {
      index: true,
      follow: true,
    },
    // Icons come from the files in src/app: favicon.ico, icon.svg and
    // apple-icon.png. Next.js adds their <link> tags itself.
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Anything else in the first segment, such as /favicon.ico, is a 404
  // rather than the Macedonian home page.
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={montserrat.variable}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-screen bg-paper font-sans text-body leading-[1.6] text-ink">
        {/* The site overview for LLMs and agents (llmstxt.org). React moves it into <head>. */}
        <link rel="describedby" href="/llms.txt" />
        <NextIntlClientProvider messages={messages}>
          <SkipLink />
          <Header />
          <main id="main-content">{children}</main>
          <FooterSwitch full={<Footer />} minimal={<Footer minimal />} />
        </NextIntlClientProvider>
        <JsonLd data={await siteJsonLd(locale)} />
      </body>
    </html>
  );
}
