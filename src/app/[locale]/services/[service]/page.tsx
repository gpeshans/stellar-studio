import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { PROJECTS, SERVICE_PAGES, STATS } from "@/lib/data";
import { QUOTE_SERVICES, isQuoteService } from "@/lib/enquiry";
import {
  breadcrumbJsonLd,
  pageAlternates,
  pageOpenGraph,
  SITE_NAME,
} from "@/lib/metadata";
import { padIndex } from "@/lib/utils";
import SectionTitle from "@/components/SectionTitle";
import ProjectGrid from "@/components/ProjectGrid";
import ContactCTA from "@/components/ContactCTA";
import JsonLd from "@/components/JsonLd";

// Architecture and Interiors in depth: what's included, how we work, the
// questions people ask, and the projects. The Services page is the overview.

interface PageProps {
  params: Promise<{ locale: string; service: string }>;
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    QUOTE_SERVICES.map((service) => ({ locale, service }))
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, service } = await params;
  if (!isQuoteService(service)) return {};

  const t = await getTranslations({ locale, namespace: `servicePages.${service}` });
  const path = `/services/${service}`;
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: pageAlternates(locale, path),
    openGraph: pageOpenGraph(locale, path, {
      title: `${t("metaTitle")} | ${SITE_NAME}`,
      description: t("metaDescription"),
    }),
  };
}

const SECTION = "grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-x-12 gap-y-8 px-[var(--pad)] py-16 border-t border-gray-5";
const SECTION_TITLE = "font-display text-[clamp(24px,3vw,36px)] font-bold leading-[1.15] tracking-tight";
const ITEM_TITLE = "font-display text-lg font-semibold tracking-tight";
const ITEM_TEXT = "mt-2 font-body text-[15px] font-light leading-[1.75] text-gray-2";

export default async function ServicePage({ params }: PageProps) {
  const { locale, service } = await params;
  if (!isQuoteService(service)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("servicePages");
  const ts = await getTranslations(`data.services.${service}`);
  const tn = await getTranslations("nav");
  const { steps, faq } = SERVICE_PAGES[service];
  const countries = STATS.find((stat) => stat.key === "countries")?.value ?? "";
  const points: string[] = ts.has("points") ? ts.raw("points") : [];
  const options: { title: string; desc: string }[] = ts.has("options") ? ts.raw("options") : [];

  return (
    <div className="pt-16">
      <SectionTitle
        as="h1"
        label={tn("services")}
        title={t(`${service}.title`)}
        sub={ts("audience")}
      />
      <p className="px-[var(--pad)] pb-16 max-w-[calc(720px+2*var(--pad))] font-body text-[17px] font-light leading-[1.8] text-gray-2">
        {ts("desc")}
      </p>

      <section className={SECTION}>
        <h2 className={SECTION_TITLE}>{t("included")}</h2>
        <div>
          {points.length > 0 && (
            <ul className="flex flex-col gap-3">
              {points.map((point) => (
                <li
                  key={point}
                  className="relative pl-5 font-body text-[15px] font-light leading-[1.7] text-gray-1 before:absolute before:left-0 before:top-[0.85em] before:h-px before:w-2.5 before:bg-gray-3"
                >
                  {point}
                </li>
              ))}
            </ul>
          )}
          {options.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-gray-5 border border-gray-5">
              {options.map((option) => (
                <div key={option.title} className="bg-white p-6">
                  <h3 className={ITEM_TITLE}>{option.title}</h3>
                  <p className={ITEM_TEXT}>{option.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={SECTION}>
        <h2 className={SECTION_TITLE}>{t("process")}</h2>
        <ol>
          {steps.map((step, i) => (
            <li
              key={step}
              className="grid grid-cols-[32px_1fr] gap-x-4 py-6 border-b border-gray-5 first:pt-0 last:border-b-0"
            >
              <span aria-hidden="true" className="pt-1 font-display text-[13px] font-semibold text-gray-4">
                {padIndex(i)}
              </span>
              <div>
                <h3 className={ITEM_TITLE}>{t(`${service}.steps.${step}.title`)}</h3>
                <p className={ITEM_TEXT}>{t(`${service}.steps.${step}.desc`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* An open list rather than an accordion: every answer is readable at a glance. */}
      <section className={SECTION}>
        <h2 className={SECTION_TITLE}>{t("faq")}</h2>
        <div>
          {faq.map((question) => (
            <div key={question} className="py-6 border-b border-gray-5 first:pt-0 last:border-b-0">
              <h3 className={ITEM_TITLE}>{t(`${service}.faq.${question}.q`)}</h3>
              <p className={ITEM_TEXT}>{t(`${service}.faq.${question}.a`, { countries })}</p>
            </div>
          ))}
        </div>
      </section>

      <SectionTitle label={ts("title")} title={t(`${service}.projects`)} />
      <ProjectGrid projects={PROJECTS.filter((project) => project.category === service)} />

      <div className="pt-16">
        <ContactCTA service={service} />
      </div>

      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tn("home"), url: "/" },
          { name: tn("services"), url: "/services" },
          { name: ts("title"), url: `/services/${service}` },
        ])}
      />
    </div>
  );
}
