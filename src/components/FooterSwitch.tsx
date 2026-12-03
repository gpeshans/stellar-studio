"use client";

import type { ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";

/**
 * Which footer a page gets: none on home (it has its own over the slideshow),
 * the minimal one on contact (the page itself has every way to reach the
 * studio), the full one everywhere else.
 */
export default function FooterSwitch({ full, minimal }: { full: ReactNode; minimal: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/") return null;
  if (pathname === "/contact") return minimal;
  return full;
}
