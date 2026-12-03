"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { ProjectFilter } from "@/lib/data";
import { setSearchParam, useSearchParam } from "@/lib/use-search-param";

/** A project's tile, rendered on the server, and which project it is. */
export type Tile = { slug: string; tile: ReactNode };

/**
 * Project tiles three to a row (two on phones). Given filters, it lists them
 * above as buttons; the one picked goes in ?filter= so a filtered view can be
 * shared. Without JavaScript the buttons do nothing and every project shows.
 */
export default function ProjectGrid({ tiles, filters }: { tiles: Tile[]; filters?: ProjectFilter[] }) {
  const t = useTranslations("projects");
  const param = useSearchParam("filter");
  const active = filters?.find(({ key }) => key === param);
  const shown = active ? tiles.filter(({ slug }) => active.slugs.includes(slug)) : tiles;
  const current = active?.key ?? "all";
  const options: (typeof current)[] = ["all", ...(filters ?? []).map(({ key }) => key)];

  return (
    <>
      {filters && (
        <>
          <div
            role="group"
            aria-label={t("filters.label")}
            className="mb-[calc(var(--spacing-rowgap)*0.6)] flex flex-wrap gap-x-[1.3em] text-tname leading-[1.3]"
          >
            {options.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={key === current}
                onClick={() => setSearchParam("filter", key === "all" ? null : key)}
                className={`cursor-pointer py-1 transition-colors ${
                  key === current
                    ? "underline decoration-1 underline-offset-[0.3em]"
                    : "text-muted hover:text-cobalt"
                }`}
              >
                {t(`filters.${key}`)}
              </button>
            ))}
          </div>
          {/* Says what's showing after each pick, for screen readers. */}
          <p aria-live="polite" className="sr-only">
            {`${t(`filters.${current}`)}: ${t("count", { count: shown.length })}`}
          </p>
        </>
      )}
      <ul className="grid grid-cols-2 gap-x-wgap gap-y-rowgap md:grid-cols-3">
        {shown.map(({ slug, tile }) => (
          <li key={slug}>{tile}</li>
        ))}
      </ul>
    </>
  );
}
