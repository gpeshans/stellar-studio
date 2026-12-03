"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import type { ProjectImage } from "@/lib/types";

const isWide = (image: ProjectImage) => image.width / image.height >= 1.2;

/**
 * Lays the images out in rows: wide ones alone, upright ones in pairs. An
 * upright image waiting for a partner may move past wide ones.
 */
function toRows(images: ProjectImage[]) {
  const rows: ProjectImage[][] = [];
  let waiting: ProjectImage | null = null;
  for (const image of images) {
    if (isWide(image)) {
      rows.push([image]);
    } else if (waiting) {
      rows.push([waiting, image]);
      waiting = null;
    } else {
      waiting = image;
    }
  }
  if (waiting) rows.push([waiting]);
  return rows;
}

const FULL_WIDTH = "(min-width: 768px) 58vw, 100vw";
const HALF_WIDTH = "(min-width: 768px) 29vw, 50vw";

/**
 * A project's photos in the page's column: wide ones across it, upright ones
 * side by side at the same height. Each is shown whole, never cropped, so its
 * watermark stays intact, and opens full screen on click.
 */
export default function ProjectGallery({ title, images }: { title: string; images: ProjectImage[] }) {
  const t = useTranslations("project");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  const rows = toRows(images);
  // The order people see them in, which the full-screen view follows.
  const ordered = rows.flat();

  return (
    <div className="mt-7 flex flex-col gap-galgap md:mt-12">
      {rows.map((row) => {
        const lone = row.length === 1 && !isWide(row[0]);
        return (
          <div key={row[0].src} className={`flex gap-galgap ${lone ? "w-1/2 self-center" : ""}`}>
            {row.map((image) => {
              const i = ordered.indexOf(image);
              const ratio = image.width / image.height;
              return (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => {
                    setIndex(i);
                    setOpen(true);
                  }}
                  aria-label={t("openImage", { number: i + 1, count: ordered.length })}
                  className="gallery-trigger relative block min-w-0 overflow-hidden bg-[#eeece9]"
                  // In a pair, widths follow the shapes so both are the same height.
                  style={{ aspectRatio: ratio, flex: `${ratio} 1 0%` }}
                >
                  <Image
                    src={image.src}
                    alt={t("imageAlt", { title, number: i + 1 })}
                    fill
                    // The first image is the page's largest; fetch it straight away.
                    loading={i === 0 ? "eager" : undefined}
                    fetchPriority={i === 0 ? "high" : undefined}
                    className="object-cover"
                    sizes={row.length === 1 && !lone ? FULL_WIDTH : HALF_WIDTH}
                  />
                </button>
              );
            })}
          </div>
        );
      })}

      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={index}
        slides={ordered.map((image, i) => ({
          src: image.src,
          width: image.width,
          height: image.height,
          alt: t("imageAlt", { title, number: i + 1 }),
        }))}
        plugins={[Zoom]}
        on={{ view: ({ index: i }) => setIndex(i) }}
        animation={{ fade: 300, swipe: 400 }}
        controller={{ closeOnBackdropClick: true }}
        carousel={{ imageFit: "contain" }}
        styles={{ container: { backgroundColor: "rgba(0, 0, 0, 0.92)" } }}
      />
    </div>
  );
}
