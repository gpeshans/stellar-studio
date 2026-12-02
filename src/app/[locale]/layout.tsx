import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cormorant_Garamond, Manrope, Inter } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { routing } from "@/i18n/routing";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SkipLink from "@/components/SkipLink";
import ScrollIndicator from "@/components/ScrollIndicator";
import JsonLd from "@/components/JsonLd";
import {
  NOT_FOUND_TITLE,
  openGraphDefaults,
  siteJsonLd,
  SITE_NAME,
  SITE_URL,
} from "@/lib/metadata";
import "../globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  weight: ["200", "300", "400", "500", "600"],
  variable: "--font-inter",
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
    // Icons come from the files in src/app: favicon.ico, icon.tsx and
    // apple-icon.tsx. Next.js adds their <link> tags itself.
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
      className={`${cormorant.variable} ${manrope.variable} ${inter.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-screen bg-white text-black font-body">
        {/* The site overview for LLMs and agents (llmstxt.org). React moves it into <head>. */}
        <link rel="describedby" href="/llms.txt" />
        <NextIntlClientProvider messages={messages}>
          <SkipLink />
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
        </NextIntlClientProvider>
        <ScrollIndicator />
        <JsonLd data={await siteJsonLd(locale)} />
      </body>
    </html>
  );
}
