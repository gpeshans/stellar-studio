import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SERVICES, serviceAnchor, type ServiceKey } from "@/lib/data";
import SectionTitle from "@/components/SectionTitle";
import ServiceRow from "@/components/ServiceRow";
import ContactCTA from "@/components/ContactCTA";
import JsonLd from "@/components/JsonLd";
import {
  breadcrumbJsonLd,
  pageAlternates,
  pageOpenGraph,
  SITE_NAME,
} from "@/lib/metadata";
import { contactHref, isQuoteService } from "@/lib/enquiry";
import type { Service } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("servicesTitle"),
    description: t("servicesDesc"),
    alternates: pageAlternates(locale, "/services"),
    openGraph: pageOpenGraph(locale, "/services", {
      title: `${t("servicesTitle")} | ${SITE_NAME}`,
      description: t("servicesDesc"),
    }),
  };
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("services");
  const ts = await getTranslations("data.services");
  const tn = await getTranslations("nav");
  const th = await getTranslations("home");

  const service = (key: ServiceKey): Service => ({
    title: ts(`${key}.title`),
    tagline: ts(`${key}.tagline`),
    audience: ts(`${key}.audience`),
    desc: ts(`${key}.desc`),
    points: ts.has(`${key}.points`) ? ts.raw(`${key}.points`) : undefined,
    options: ts.has(`${key}.options`) ? ts.raw(`${key}.options`) : undefined,
  });

  return (
    <div className="pt-16">
      <SectionTitle as="h1" label={t("label")} title={t("title")} sub={t("sub")} />

      <div className="px-[clamp(20px,5vw,72px)] pb-20">
        {SERVICES.map((key, i) => (
          <ServiceRow
            key={key}
            id={serviceAnchor(key)}
            service={service(key)}
            index={i}
            cta={{
              label: t(isQuoteService(key) ? "requestQuote" : "sendEnquiry"),
              href: contactHref(key),
            }}
            more={
              isQuoteService(key)
                ? { label: th("serviceLink"), href: `/services/${key}` }
                : undefined
            }
          />
        ))}
      </div>

      <ContactCTA />

      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tn("home"), url: "/" },
          { name: tn("services"), url: "/services" },
        ])}
      />
    </div>
  );
}
