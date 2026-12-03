import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ContactForm from "@/components/ContactForm";
import JsonLd from "@/components/JsonLd";
import {
  breadcrumbJsonLd,
  pageAlternates,
  pageOpenGraph,
  SITE_NAME,
} from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("contactTitle"),
    description: t("contactDesc"),
    alternates: pageAlternates(locale, "/contact"),
    openGraph: pageOpenGraph(locale, "/contact", {
      title: `${t("contactTitle")} | ${SITE_NAME}`,
      description: t("contactDesc"),
    }),
  };
}

/**
 * Contact: a line on what happens next and the working hours, beside the form.
 * Email, phone and the city are in the footer right below.
 */
export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("contact");
  const tf = await getTranslations("footer");
  const tn = await getTranslations("nav");

  return (
    <div className="px-side pt-[calc(var(--spacing-hpad)*0.4)] pb-sec">
      <div className="mx-auto grid max-w-col items-start gap-y-9 md:grid-cols-2 md:gap-x-cgap">
        <h1 className="sr-only">{t("title")}</h1>
        <div>
          <p className="text-lead leading-[1.45]">{t("intro")}</p>
          <p className="mt-7">
            <span className="block text-small text-muted lowercase">{t("studio.hours")}</span>
            <span className="block">{tf("hours")}</span>
          </p>
        </div>
        <ContactForm />
      </div>

      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tn("home"), url: "/" },
          { name: tn("contact"), url: "/contact" },
        ])}
      />
    </div>
  );
}
