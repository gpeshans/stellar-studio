import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { serviceAnchor, type ServiceKey } from "@/lib/data";
import { contactHref, isQuoteService } from "@/lib/enquiry";

const MAIN: ServiceKey[] = ["architecture", "interiors"];
const MORE: ServiceKey[] = ["dayWithArchitect", "glowUp", "beforeYouBuy"];
const LINK = "text-cobalt hover:underline hover:underline-offset-[3px]";

/**
 * "What we do" on About: Architecture and Interiors side by side, each with
 * its own page and a quote, then the three smaller services, each leading to
 * the contact form with that service picked.
 */
export default function AboutServices() {
  const t = useTranslations("data.services");
  const ts = useTranslations("studio");
  const tsv = useTranslations("services");
  const th = useTranslations("home");

  const service = (key: ServiceKey) => {
    const main = isQuoteService(key);
    return (
      <div key={key} id={serviceAnchor(key)}>
        <h3 className={`leading-[1.3] ${main ? "text-[20px]" : "text-[18px]"}`}>{t(`${key}.title`)}</h3>
        <p className="mt-[3px] mb-3 text-small text-muted">{t(`${key}.tagline`)}</p>
        <p className={main ? "text-[16px]" : "text-[15px]"}>{t(`${key}.summary`)}</p>
        <p className="mt-3.5 flex flex-wrap gap-x-[22px] gap-y-1 text-small">
          {main && (
            <Link href={`/services/${key}`} className={LINK}>
              {th("serviceLink")}
              <span className="sr-only"> {ts("learnMoreAbout", { service: t(`${key}.title`) })}</span>
            </Link>
          )}
          <Link href={contactHref(key)} className={LINK}>
            {tsv(main ? "requestQuote" : "sendEnquiry")}
          </Link>
        </p>
      </div>
    );
  };

  return (
    <section id="services" aria-labelledby="what-we-do">
      <h2 id="what-we-do" className="mb-5 text-name leading-[1.3] lowercase md:mb-[30px]">
        {ts("whatWeDo")}
      </h2>
      <div className="grid gap-y-4 md:grid-cols-2 md:gap-x-cgap">{MAIN.map(service)}</div>
      <div className="mt-[34px] grid gap-[30px] md:mt-14 md:grid-cols-3">{MORE.map(service)}</div>
    </section>
  );
}
