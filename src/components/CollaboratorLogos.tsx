import Image from "next/image";
import { COLLABORATORS } from "@/lib/data";
import type { Collaborator } from "@/lib/types";

// Logos come in very different shapes, so each gets the same area rather than
// the same height: long wordmarks sit lower, compact marks taller.
const LOGO_AREA = 7600; // px² on wide screens; phones show them at 62%

function logoSize({ width, height, scale = 1 }: Collaborator["logo"]) {
  const h = Math.sqrt((LOGO_AREA * height) / width) * scale;
  const w = Math.round((h * width) / height);
  return { width: w, height: Math.round((w * height) / width) };
}

/** The firms we work with, as a row of black logos linking to their sites. */
export default function CollaboratorLogos() {
  return (
    <ul className="mt-[26px] flex flex-wrap items-center gap-x-9 gap-y-6 [--logo-k:0.62] md:mt-9 md:gap-x-[60px] md:gap-y-9 md:[--logo-k:1]">
      {COLLABORATORS.map(({ name, url, logo }) => {
        const size = logoSize(logo);
        return (
          <li key={name}>
            <a href={url} target="_blank" rel="noopener noreferrer" className="block transition-opacity hover:opacity-70">
              {/* Served as they are: they're tiny, and a resized copy's
                  proportions drift by a fraction. */}
              <Image
                src={logo.src}
                alt={name}
                width={size.width}
                height={size.height}
                unoptimized
                className="h-auto"
                style={{ width: `calc(${size.width}px * var(--logo-k))` }}
              />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
