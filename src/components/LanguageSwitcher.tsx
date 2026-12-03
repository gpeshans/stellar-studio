"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const LABELS = { mk: "мк", en: "en" } as const;
type Locale = keyof typeof LABELS;
const ORDER: Locale[] = ["mk", "en"];

/**
 * The language dropdown next to the © line at the foot of every page: the
 * current language, opening upward to the others. Albanian is listed as
 * coming soon.
 */
export default function LanguageSwitcher({
  className = "text-[14px]",
  align = "center",
}: {
  className?: string;
  /** Where the list opens: centred on the button, or ending at its right edge. */
  align?: "center" | "end";
}) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const t = useTranslations("language");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Close on a click elsewhere or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className={`relative leading-[1.2] ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="language-list"
        aria-label={`${t("label")}: ${LABELS[locale]}`}
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-[0.45em] py-0.5 transition-colors hover:text-cobalt"
      >
        {LABELS[locale]}
        <span
          aria-hidden="true"
          className={`size-[0.42em] border-r border-b border-current ${
            open ? "translate-y-[0.1em] rotate-[225deg]" : "-translate-y-[0.18em] rotate-45"
          }`}
        />
      </button>
      {open && (
        <ul
          id="language-list"
          className={`absolute bottom-[calc(100%+8px)] z-20 min-w-[118px] bg-paper py-1.5 text-left shadow-[0_0_0_1px_rgba(0,0,0,0.14),0_10px_24px_-12px_rgba(0,0,0,0.3)] ${
            align === "end" ? "right-0" : "left-1/2 -translate-x-1/2"
          }`}
        >
          {ORDER.map((loc) => (
            <li key={loc}>
              <Link
                href={pathname}
                locale={loc}
                hrefLang={loc}
                lang={loc}
                aria-current={loc === locale ? "true" : undefined}
                onClick={() => setOpen(false)}
                className={`flex whitespace-nowrap px-3.5 py-1.5 transition-colors hover:text-cobalt ${
                  loc === locale ? "underline decoration-1 underline-offset-4" : ""
                }`}
              >
                {LABELS[loc]}
              </Link>
            </li>
          ))}
          <li>
            <span className="flex items-baseline gap-[0.6em] whitespace-nowrap px-3.5 py-1.5 text-muted">
              <span lang="sq">sq</span>{" "}
              <em className="text-[0.86em] not-italic">{t("soon")}</em>
            </span>
          </li>
        </ul>
      )}
    </div>
  );
}
