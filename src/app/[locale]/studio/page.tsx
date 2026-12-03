import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import AboutServices from "@/components/AboutServices";
import CollaboratorLogos from "@/components/CollaboratorLogos";
import JsonLd from "@/components/JsonLd";
import { FOUNDER_PHOTO, STATS } from "@/lib/data";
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
    title: t("studioTitle"),
    description: t("studioDesc"),
    alternates: pageAlternates(locale, "/studio"),
    openGraph: pageOpenGraph(locale, "/studio", {
      title: `${t("studioTitle")} | ${SITE_NAME}`,
      description: t("studioDesc"),
    }),
  };
}

const TWO_COLUMNS = "grid gap-y-6 md:grid-cols-2 md:gap-x-cgap";
const HEADING = "mb-5 text-name leading-[1.3] lowercase md:mb-[30px]";

/**
 * About: Brankica, the studio, its numbers, what we do and who we work with,
 * in the column every text page shares.
 */
export default async function StudioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("studio");
  const tst = await getTranslations("stats");
  const tn = await getTranslations("nav");

  return (
    <div className="px-side pt-[calc(var(--spacing-hpad)*0.4)] pb-sec">
      <div className="mx-auto grid max-w-col gap-sec">
        <h1 className="sr-only">{t("title")}</h1>

        <section className={`${TWO_COLUMNS} items-start`}>
          <div className="relative aspect-[2/3] overflow-hidden bg-[#eeece9]">
            <Image
              src={FOUNDER_PHOTO}
              alt={t("founder.photoAlt")}
              fill
              preload
              sizes="(min-width: 768px) 27vw, 100vw"
              className="object-cover"
              style={{ objectPosition: "55% 50%" }}
            />
          </div>
          <div>
            <h2 className="text-name leading-[1.3]">{t("founder.name")}</h2>
            <p className="mt-1 mb-[18px] text-small text-muted">{t("founder.role")}</p>
            <p>{t("founder.paragraph1")}</p>
            <p className="mt-3.5">{t("founder.paragraph2")}</p>
          </div>
        </section>

        <section>
          <p className="mb-[22px] text-title leading-[1.3] text-balance md:mb-9">{t("tagline")}</p>
          <div className={TWO_COLUMNS}>
            <p>{t("paragraph1")}</p>
            <p>{t("paragraph2")}</p>
          </div>
        </section>

        <dl className="grid grid-cols-2 gap-x-3.5 gap-y-[26px] md:grid-cols-4 md:gap-6">
          {STATS.map(({ key, value }) => (
            <div key={key} className="flex flex-col-reverse">
              <dt className="mt-2.5 text-small text-muted lowercase">{tst(key)}</dt>
              <dd className="text-num leading-none text-cobalt tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <AboutServices />

        <section aria-labelledby="collaborators">
          <h2 id="collaborators" className={HEADING}>
            {t("collaborators.title")}
          </h2>
          <p className="-mt-2 max-w-[52ch] text-small text-muted md:-mt-4">{t("collaborators.sub")}</p>
          <CollaboratorLogos />
        </section>
      </div>

      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tn("home"), url: "/" },
          { name: tn("studio"), url: "/studio" },
        ])}
      />
    </div>
  );
}
