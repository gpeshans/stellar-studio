import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Project } from "@/lib/types";

/**
 * A project on the Work grid: its photo cropped tall (2:3), from the plain
 * copy so no watermark gets cut, and its name beneath.
 */
export default function ProjectTile({ project, eager = false }: { project: Project; eager?: boolean }) {
  const tp = useTranslations("data.projects");

  return (
    <Link href={`/projects/${project.slug}`} className="group block">
      <span className="relative block aspect-[2/3] overflow-hidden bg-[#eeece9]">
        {/* The name is right below, so the photo needs no text of its own. */}
        <Image
          src={project.tile.image.plain}
          alt=""
          fill
          sizes="(min-width: 768px) 27vw, 46vw"
          loading={eager ? "eager" : undefined}
          fetchPriority={eager ? "high" : undefined}
          className="object-cover transition-opacity duration-300 group-hover:opacity-90"
          style={{ objectPosition: project.tile.position }}
        />
      </span>
      <span className="mt-[calc(var(--text-tname)*0.6)] block text-tname leading-[1.3]">
        {tp(`${project.slug}.title`)}
      </span>
    </Link>
  );
}
