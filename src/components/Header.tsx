"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import Logo from "./Logo";

const PAGES = [
  { key: "work", href: "/projects" },
  { key: "studio", href: "/studio" },
  { key: "contact", href: "/contact" },
] as const;
type Page = (typeof PAGES)[number];

/**
 * The menu page an address belongs to, and whether it's that page itself or
 * one below it (a project, a service).
 */
function sectionOf(pathname: string): { page: Page; exact: boolean } | null {
  const page = (key: Page["key"]) => PAGES.find((p) => p.key === key)!;
  if (pathname === "/projects") return { page: page("work"), exact: true };
  if (pathname.startsWith("/projects/")) return { page: page("work"), exact: false };
  if (pathname === "/studio") return { page: page("studio"), exact: true };
  if (pathname.startsWith("/services")) return { page: page("studio"), exact: false };
  if (pathname === "/contact") return { page: page("contact"), exact: true };
  return null;
}

/**
 * The header on every page but home: the logo across the page, then the page
 * you're on in orange on the left and the other pages on the right. It stays
 * at the top and has no background, so the page scrolls under it.
 */
export default function Header() {
  const pathname = usePathname();
  const t = useTranslations("menu");
  const tn = useTranslations("nav");

  // The home page has its own logo and menu, over the slideshow.
  if (pathname === "/") return null;

  const section = sectionOf(pathname);
  const others = PAGES.filter((p) => p.key !== section?.page.key);
  const label = "text-label leading-none text-orange";

  return (
    <header className="sticky top-0 z-40 px-side pt-hpad pb-[calc(var(--spacing-hpad)*0.55)]">
      <Link href="/" aria-label="Stellar Architecture" className="block">
        <Logo />
      </Link>
      <div className="mt-[calc(var(--text-label)*0.27)] flex items-baseline justify-between gap-4">
        {section ? (
          section.exact ? (
            <p className={label}>{t(section.page.key)}</p>
          ) : (
            <Link href={section.page.href} className={label}>
              {t(section.page.key)}
            </Link>
          )
        ) : (
          <span />
        )}
        <nav aria-label={tn("menu")}>
          <ul className="flex items-baseline gap-[1.1em] text-nav leading-none">
            {others.map((p) => (
              <li key={p.key}>
                <Link href={p.href} className="transition-colors hover:text-cobalt">
                  {t(p.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
