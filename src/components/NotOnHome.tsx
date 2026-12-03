"use client";

import { usePathname } from "@/i18n/navigation";

/** Shows its children on every page but home, which has its own footer over the slideshow. */
export default function NotOnHome({ children }: { children: React.ReactNode }) {
  return usePathname() === "/" ? null : children;
}
