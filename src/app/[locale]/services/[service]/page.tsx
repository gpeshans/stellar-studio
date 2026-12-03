import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { PROJECTS, SERVICE_PAGES, STATS } from "@/lib/data";
import { QUOTE_SERVICES, contactHref, isQuoteService } from "@/lib/enquiry";
import {
  breadcrumbJsonLd,
  pageAlternates,
  pageOpenGraph,
  SITE_NAME,
} from "@/lib/metadata";
import WorkGrid from "@/components/WorkGrid";
import JsonLd from "@/components/JsonLd";

// Architecture and Interiors in depth: what's included, how we work, the
// questions people ask, and the projects. About's "What we do" links here.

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

const HEADING = "mb-5 text-name leading-[1.3] lowercase md:mb-[30px]";
const ITEM_TITLE = "text-[20px] leading-[1.3]";

export default async function ServicePage({ params }: PageProps) {
  const { locale, service } = await params;
  if (!isQuoteService(service)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("servicePages");
  const ts = await getTranslations(`data.services.${service}`);
  const tsv = await getTranslations("services");
  const tn = await getTranslations("nav");
  const { steps, faq } = SERVICE_PAGES[service];
  const countries = STATS.find((stat) => stat.key === "countries")?.value ?? "";
  const points: string[] = ts.has("points") ? ts.raw("points") : [];
  const options: { title: string; desc: string }[] = ts.has("options") ? ts.raw("options") : [];

  return (
    <div className="px-side pt-[calc(var(--spacing-hpad)*0.4)] pb-sec">
      <article className="mx-auto grid max-w-col gap-sec">
        <header>
          <h1 className="text-title leading-[1.15] text-balance">{t(`${service}.title`)}</h1>
          <p className="mt-5 text-lead leading-[1.45]">{ts("audience")}</p>
          <p className="mt-5 max-w-[60ch]">{ts("desc")}</p>
        </header>

        <section>
          <h2 className={HEADING}>{t("included")}</h2>
          {points.length > 0 && (
            <ul className="grid gap-2.5">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
          {options.length > 0 && (
            <div className="grid gap-y-6 md:grid-cols-2 md:gap-x-cgap">
              {options.map((option) => (
                <div key={option.title}>
                  <h3 className={ITEM_TITLE}>{option.title}</h3>
                  <p className="mt-1.5">{option.desc}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className={HEADING}>{t("process")}</h2>
          <ol className="grid gap-6">
            {steps.map((step) => (
              <li key={step}>
                <h3 className={ITEM_TITLE}>{t(`${service}.steps.${step}.title`)}</h3>
                <p className="mt-1.5">{t(`${service}.steps.${step}.desc`)}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* An open list rather than an accordion: every answer is readable at a glance. */}
        <section>
          <h2 className={HEADING}>{t("faq")}</h2>
          <div className="grid gap-6">
            {faq.map((question) => (
              <div key={question}>
                <h3 className={ITEM_TITLE}>{t(`${service}.faq.${question}.q`)}</h3>
                <p className="mt-1.5">{t(`${service}.faq.${question}.a`, { countries })}</p>
              </div>
            ))}
          </div>
        </section>

        <p className="text-lead">
          <Link href={contactHref(service)} className="text-cobalt hover:underline hover:underline-offset-4">
            {tsv("requestQuote")}
          </Link>
        </p>
      </article>

      <section className="mt-sec">
        <h2 className={HEADING}>{t(`${service}.projects`)}</h2>
        <WorkGrid projects={PROJECTS.filter((project) => project.category === service)} />
      </section>

      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tn("home"), url: "/" },
          { name: tn("studio"), url: "/studio" },
          { name: ts("title"), url: `/services/${service}` },
        ])}
      />
    </div>
  );
}
