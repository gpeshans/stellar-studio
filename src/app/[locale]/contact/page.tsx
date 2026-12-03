import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ContactForm from "@/components/ContactForm";
import JsonLd from "@/components/JsonLd";
import SocialLinks from "@/components/SocialLinks";
import { CONTACT } from "@/lib/contact";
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

const LABEL = "text-small text-muted lowercase";
const LINK = "transition-colors hover:text-cobalt";

/**
 * Contact, centred on the page: the form with a line on what happens next,
 * and every way to reach the studio (email, phone, working hours, social
 * profiles). The form comes first, as the main task; from 1280px the details
 * sit to its left. The footer here is only the © line: the page has the rest.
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
      <div className="mx-auto grid max-w-[520px] items-start gap-y-16 xl:max-w-[1000px] xl:grid-cols-[minmax(0,1fr)_520px] xl:gap-x-cgap">
        <h1 className="sr-only">{t("title")}</h1>

        {/* "Let's work together" in the footer links here: /contact#form. */}
        <section id="form" aria-label={t("title")} className="xl:col-start-2 xl:row-start-1">
          <p className="mb-9 text-lead leading-[1.45]">{t("intro")}</p>
          <ContactForm />
        </section>

        <section aria-label={t("studio.title")} className="xl:col-start-1 xl:row-start-1">
          <dl className="grid gap-y-5">
            <div>
              <dt className={LABEL}>{t("studio.email")}</dt>
              <dd>
                <a href={`mailto:${CONTACT.email}`} className={LINK}>
                  {CONTACT.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className={LABEL}>{t("studio.phone")}</dt>
              <dd>
                <a href={`tel:${CONTACT.phoneE164}`} className={LINK}>
                  {CONTACT.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className={LABEL}>{t("studio.hours")}</dt>
              <dd>{tf("hours")}</dd>
            </div>
            <div>
              <dt className={LABEL}>{t("studio.follow")}</dt>
              <dd>
                <SocialLinks className="mt-1.5" />
              </dd>
            </div>
          </dl>
        </section>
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
