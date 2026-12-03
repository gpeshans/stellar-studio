import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { PROJECTS, getProject, nextProject } from "@/lib/data";
import {
  breadcrumbJsonLd,
  pageAlternates,
  pageOpenGraph,
  projectJsonLd,
  SITE_NAME,
} from "@/lib/metadata";
import { Link } from "@/i18n/navigation";
import ProjectGallery from "@/components/ProjectGallery";
import JsonLd from "@/components/JsonLd";

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PROJECTS.map((p) => ({ locale, slug: p.slug }))
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  const t = await getTranslations({ locale, namespace: "data.projects" });
  // Search results show a short title and description saying what and where;
  // a new project without them falls back to its name and full text.
  const text = (key: string, fallback: string) =>
    t.has(`${slug}.${key}`) ? t(`${slug}.${key}`) : t(`${slug}.${fallback}`);
  const title = text("metaTitle", "title");
  const description = text("metaDescription", "description");
  return {
    title,
    description,
    alternates: pageAlternates(locale, `/projects/${slug}`),
    openGraph: pageOpenGraph(locale, `/projects/${slug}`, {
      title: `${title} | ${SITE_NAME}`,
      description,
      // The plain cover: link previews crop it, which would cut the watermark.
      images: [{ url: project.cover.plain }],
    }),
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const project = getProject(slug);
  if (!project) notFound();

  const t = await getTranslations("data.projects");
  const tt = await getTranslations("projectTypes");
  const tc = await getTranslations("categories");
  const tn = await getTranslations("nav");
  const tpr = await getTranslations("project");
  const title = t(`${slug}.title`);
  const location = t.has(`${slug}.location`) ? t(`${slug}.location`) : undefined;
  const next = nextProject(slug);

  // Facts we don't know yet are left out rather than shown as blanks.
  const facts = [tc(project.category), tt(project.type), location, project.year, project.area]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="px-side pt-[calc(var(--spacing-hpad)*0.4)] pb-sec">
      <article className="mx-auto max-w-col">
        <h1 className="text-title leading-[1.15] text-balance">{title}</h1>
        <p className="mt-2.5 text-small text-muted">{facts}</p>
        <p className="mt-[22px] max-w-[60ch]">{t(`${slug}.description`)}</p>

        <ProjectGallery title={title} images={project.images} />

        <Link href={`/projects/${next.slug}`} className="group mt-[calc(var(--spacing-sec)*0.7)] block">
          <span className="block text-small text-muted lowercase">{tpr("nextProject")}</span>
          <span className="mt-1 block text-nx leading-[1.3] transition-colors group-hover:text-cobalt">
            {t(`${next.slug}.title`)}
          </span>
        </Link>
      </article>

      <JsonLd
        data={projectJsonLd(project, locale, {
          title,
          description: t(`${slug}.description`),
          type: tt(project.type),
          location,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: tn("home"), url: "/" },
          { name: tn("projects"), url: "/projects" },
          { name: title, url: `/projects/${slug}` },
        ])}
      />
    </div>
  );
}
