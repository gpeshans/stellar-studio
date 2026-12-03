import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// Its title is the layout's default title. That shows only here: every page
// sets its own, the home page included. The header and footer frame it.
export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <div className="px-side pt-[calc(var(--spacing-hpad)*0.4)] pb-sec">
      <div className="mx-auto min-h-[40vh] max-w-col">
        <p className="text-small text-muted">{t("code")}</p>
        <h1 className="mt-2 text-title leading-[1.15] text-balance">{t("title")}</h1>
        <p className="mt-4 max-w-[60ch]">{t("description")}</p>
        <p className="mt-7 text-lead">
          <Link href="/" className="text-cobalt hover:underline hover:underline-offset-4">
            {t("button")}
          </Link>
        </p>
      </div>
    </div>
  );
}
