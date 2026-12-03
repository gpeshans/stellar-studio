import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CONTACT } from "@/lib/contact";
import LanguageSwitcher from "./LanguageSwitcher";
import SocialLinks from "./SocialLinks";

const LINK = "transition-colors hover:text-cobalt";

/**
 * The foot of every page: "Get in touch", then three columns on the Work
 * grid (email and phone; the city and social icons; a link to the contact
 * page), then the © line with the language dropdown, centred.
 */
export default function Footer() {
  const t = useTranslations("footer");

  return (
    <footer className="px-side pt-ftop pb-[26px]">
      <h2 className="text-ftitle font-semibold uppercase leading-[1.05] tracking-[0.01em] text-balance">
        {t("getInTouch")}
      </h2>

      <div className="mt-fgap grid grid-cols-1 items-center gap-y-[26px] text-body leading-[1.6] md:grid-cols-3 md:gap-x-wgap">
        <p className="flex flex-col items-start gap-1">
          <a href={`mailto:${CONTACT.email}`} className={LINK}>
            {CONTACT.email}
          </a>
          <a href={`tel:${CONTACT.phoneE164}`} className={LINK}>
            {CONTACT.phone}
          </a>
        </p>
        <div className="flex flex-col items-start gap-1 md:items-center md:text-center">
          <p>{t("location")}</p>
          <SocialLinks className="mt-1.5" />
        </div>
        <Link
          href="/contact"
          className={`justify-self-start text-cta font-semibold uppercase leading-[1.3] tracking-[0.06em] underline decoration-2 underline-offset-[7px] md:justify-self-end ${LINK}`}
        >
          {t("workTogether")}
        </Link>
      </div>

      <div className="mt-fgap flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        <p className="text-center text-[13px] text-muted md:text-[14px]">
          {t("copyright", { year: String(new Date().getFullYear()) })}
        </p>
        <LanguageSwitcher />
      </div>
    </footer>
  );
}
