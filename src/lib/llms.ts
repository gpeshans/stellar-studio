import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { CONTACT } from "./contact";
import {
  COLLABORATORS,
  HOME_SLIDES,
  PROJECT_CATEGORIES,
  PROJECTS,
  SERVICE_PAGES,
  SERVICES,
  STATS,
  getProject,
  type ServiceKey,
} from "./data";
import { QUOTE_SERVICES, contactHref, isQuoteService, type QuoteService } from "./enquiry";
import { SITE_NAME, SITE_URL, markdownUrl, pageUrl } from "./metadata";
import type { Project } from "./types";

// The site in markdown for LLMs and AI agents, following llmstxt.org:
// /llms.txt (an overview with links), a .md twin of every page (e.g.
// /en/studio.md) and /llms-full.txt (every English page in one file).
// Everything comes from the same messages and data as the pages, so when a
// page changes, keep the function that mirrors it below in step.

const translator = (locale: string) => getTranslations({ locale });
type Translator = Awaited<ReturnType<typeof translator>>;

/** Each language's name in that language, for links to the other one. */
const LANGUAGE_NAMES: Record<string, string> = { en: "English", mk: "Македонски", sq: "Shqip" };

/** Every page's path after the locale ("" is home), in llms-full.txt's order. */
export const PAGE_PATHS = [
  "",
  ...QUOTE_SERVICES.map((service) => `/services/${service}`),
  "/studio",
  "/projects",
  ...PROJECTS.map((project) => `/projects/${project.slug}`),
  "/contact",
];

const link = (text: string, url: string) => `[${text}](${url})`;
const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");
/** Markdown blocks with blank lines between them, skipping empty ones. */
const blocks = (...parts: (string | false | undefined)[]) =>
  parts.filter(Boolean).join("\n\n");
const pageTitle = (title: string) => `${title} | ${SITE_NAME}`;
const stat = (key: (typeof STATS)[number]["key"]) =>
  STATS.find((item) => item.key === key)?.value ?? "";

/** A page's title, then links to the page itself and to its other languages. */
function header(t: Translator, locale: string, path: string, title: string) {
  const links = [
    link(t("llms.webPage"), pageUrl(locale, path)),
    ...routing.locales
      .filter((language) => language !== locale)
      .map((language) => link(LANGUAGE_NAMES[language], markdownUrl(language, path))),
  ];
  return blocks(`# ${title}`, links.join(" · "));
}

/** The studio's details under every page, like the site's footer. */
function footer(t: Translator) {
  return blocks(
    [SITE_NAME, t("footer.location"), CONTACT.email, CONTACT.phone, t("footer.hours")].join(" · "),
    link(t("llms.overview"), `${SITE_URL}/llms.txt`)
  );
}

/**
 * How to reach the studio, as the Contact page lists it, and where it is.
 * The street address stays out, as on the site: it's in structured data only.
 */
function contactDetails(t: Translator) {
  const label = (key: string) => `**${t(`contact.studio.${key}`)}**`;
  return list([
    `${label("email")}: ${CONTACT.email}`,
    `${label("phone")}: ${CONTACT.phone}`,
    `${label("hours")}: ${t("footer.hours")}`,
    `**${t("llms.location")}**: ${t("footer.location")}`,
    `${label("follow")}: ${CONTACT.social.map(({ name, url }) => link(name, url)).join(", ")}`,
  ]);
}

function stats(t: Translator) {
  return list(STATS.map(({ key, value }) => `${t(`stats.${key}`)}: ${value}`));
}

/** A project in one line: its type, place, year and size, as far as we know them. */
function projectLine(t: Translator, locale: string, project: Project) {
  const key = `data.projects.${project.slug}`;
  const facts = [
    t(`projectTypes.${project.type}`),
    t.has(`${key}.location`) && t(`${key}.location`),
    project.year,
    project.area,
  ].filter(Boolean);
  const url = markdownUrl(locale, `/projects/${project.slug}`);
  return `${link(t(`${key}.title`), url)}: ${facts.join(" · ")}`;
}

/** Where a service is described: its own page, or "What we do" on About. */
function servicePath(key: ServiceKey) {
  return isQuoteService(key) ? `/services/${key}` : "/studio";
}

/** The Contact page link that opens the form with a service picked, as the site's links do. */
function contactUrl(locale: string, service: ServiceKey) {
  const { pathname, query } = contactHref(service);
  return `${pageUrl(locale, pathname)}?service=${query.service}`;
}

async function homePage(locale: string) {
  const t = await translator(locale);
  // The home page's menu, with what each page holds.
  const pages = [
    ["/projects", "nav.projects", "metadata.projectsDesc"],
    ["/studio", "nav.studio", "metadata.studioDesc"],
    ["/contact", "nav.contact", "metadata.contactDesc"],
  ] as const;
  const slideshow = HOME_SLIDES.map(({ slug }) => getProject(slug)).filter(
    (project) => project !== undefined
  );

  return blocks(
    header(t, locale, "", SITE_NAME),
    `> ${t("home.hero.title")}`,
    t("home.hero.sub"),
    list(
      pages.map(
        ([path, name, description]) => `${link(t(name), markdownUrl(locale, path))}: ${t(description)}`
      )
    ),
    `## ${t("nav.projects")}`,
    list(slideshow.map((project) => projectLine(t, locale, project)))
  );
}

/** Architecture or Interiors on its own page: included, process, FAQ, projects. */
async function servicePage(locale: string, service: QuoteService) {
  const t = await translator(locale);
  const s = `data.services.${service}`;
  const page = `servicePages.${service}`;
  const { steps, faq } = SERVICE_PAGES[service];
  const points: string[] = t.has(`${s}.points`) ? t.raw(`${s}.points`) : [];
  const options: { title: string; desc: string }[] = t.has(`${s}.options`)
    ? t.raw(`${s}.options`)
    : [];
  const projects = PROJECTS.filter((project) => project.category === service);

  return blocks(
    header(t, locale, `/services/${service}`, pageTitle(t(`${page}.metaTitle`))),
    `> ${t(`${page}.title`)}`,
    t(`${s}.audience`),
    t(`${s}.desc`),
    `## ${t("servicePages.included")}`,
    points.length > 0 && list(points),
    options.length > 0 && list(options.map(({ title, desc }) => `**${title}**: ${desc}`)),
    `## ${t("servicePages.process")}`,
    steps
      .map((step, i) => `${i + 1}. **${t(`${page}.steps.${step}.title`)}**: ${t(`${page}.steps.${step}.desc`)}`)
      .join("\n"),
    `## ${t("servicePages.faq")}`,
    ...faq.map((question) =>
      blocks(
        `### ${t(`${page}.faq.${question}.q`)}`,
        t(`${page}.faq.${question}.a`, { countries: stat("countries") })
      )
    ),
    `## ${t(`${page}.projects`)}`,
    list(projects.map((project) => projectLine(t, locale, project))),
    link(t("services.requestQuote"), contactUrl(locale, service))
  );
}

async function studioPage(locale: string) {
  const t = await translator(locale);
  // "What we do": each service in a line, with its page and the contact link.
  const service = (key: ServiceKey) => {
    const s = `data.services.${key}`;
    const cta = isQuoteService(key) ? "services.requestQuote" : "services.sendEnquiry";
    const links = [
      isQuoteService(key) && link(t("home.serviceLink"), markdownUrl(locale, servicePath(key))),
      link(t(cta), contactUrl(locale, key)),
    ].filter(Boolean);
    return `**${t(`${s}.title`)}** (${t(`${s}.tagline`)}): ${t(`${s}.summary`)} ${links.join(" · ")}`;
  };

  return blocks(
    header(t, locale, "/studio", pageTitle(t("metadata.studioTitle"))),
    `## ${t("studio.founder.name")} — ${t("studio.founder.role")}`,
    t("studio.founder.paragraph1"),
    t("studio.founder.paragraph2"),
    `> ${t("studio.tagline")}`,
    t("studio.paragraph1"),
    t("studio.paragraph2"),
    stats(t),
    `## ${t("studio.whatWeDo")}`,
    list(SERVICES.map(service)),
    `## ${t("studio.collaborators.title")}`,
    t("studio.collaborators.sub"),
    list(COLLABORATORS.map(({ name, url }) => link(name, url)))
  );
}

async function projectsPage(locale: string) {
  const t = await translator(locale);
  const category = (name: (typeof PROJECT_CATEGORIES)[number]) =>
    blocks(
      `## ${t(`categories.${name}`)}`,
      list(
        PROJECTS.filter((project) => project.category === name).map((project) =>
          projectLine(t, locale, project)
        )
      )
    );

  return blocks(
    header(t, locale, "/projects", pageTitle(t("metadata.projectsTitle"))),
    t("projects.sub"),
    ...PROJECT_CATEGORIES.map(category)
  );
}

async function projectPage(locale: string, slug: string) {
  const project = getProject(slug);
  if (!project) return null;

  const t = await translator(locale);
  const key = `data.projects.${slug}`;
  const title = t(`${key}.title`);
  const text = (field: string) => (t.has(`${key}.${field}`) ? t(`${key}.${field}`) : undefined);
  // The facts the page shows; ones we don't know yet are left out.
  const facts = [
    [t("llms.type"), t(`projectTypes.${project.type}`)],
    [t("project.category"), t(`categories.${project.category}`)],
    [t("project.location"), text("location")],
    [t("project.year"), project.year],
    [t("project.area"), project.area],
    [t("project.client"), text("client")],
  ].filter(([, value]) => value);
  const images = project.images.map(
    (image, i) =>
      `![${t("project.imageAlt", { title, number: i + 1 })}](${SITE_URL}${image.src})`
  );

  return blocks(
    header(t, locale, `/projects/${slug}`, pageTitle(title)),
    t(`${key}.description`),
    list(facts.map(([label, value]) => `${label}: ${value}`)),
    `## ${t("llms.images")}`,
    images.join("\n"),
    `${t("project.similarHeading")} ` +
      link(t("project.requestQuote"), contactUrl(locale, project.category))
  );
}

async function contactPage(locale: string) {
  const t = await translator(locale);
  const choices = [...SERVICES.map((key) => t(`data.services.${key}.title`)), t("contact.form.other")];

  return blocks(
    header(t, locale, "/contact", pageTitle(t("metadata.contactTitle"))),
    `> ${t("contact.title")}`,
    t("contact.intro"),
    // The form, field by field, then what happens after sending it.
    list([
      `**${t("contact.form.planning")}** ${choices.join(" · ")}`,
      [t("contact.form.name"), t("contact.form.email"), t("contact.form.phoneOptional")].join(", "),
      t("contact.form.messageOptional"),
      `[ ] ${t("contact.form.newsletter")}`,
    ]),
    `${t("contact.form.privacy")} ` +
      t("llms.formOrEmail", { url: pageUrl(locale, "/contact"), email: CONTACT.email }),
    `## ${t("contact.studio.title")}`,
    contactDetails(t)
  );
}

/** A page's markdown without the footer, or null if there's no such page. */
async function pageBody(locale: string, path: string) {
  switch (path) {
    case "":
      return homePage(locale);
    case "/studio":
      return studioPage(locale);
    case "/projects":
      return projectsPage(locale);
    case "/contact":
      return contactPage(locale);
  }
  const service = path.match(/^\/services\/([^/]+)$/)?.[1];
  if (service) return isQuoteService(service) ? servicePage(locale, service) : null;
  const slug = path.match(/^\/projects\/([^/]+)$/)?.[1];
  return slug ? projectPage(locale, slug) : null;
}

/** A page's markdown twin, served at its address with .md added. */
export async function pageMarkdown(locale: string, path: string) {
  const body = await pageBody(locale, path);
  if (body === null) return null;
  return `${blocks(body, "---", footer(await translator(locale)))}\n`;
}

/** /llms.txt: who the studio is, how to reach it, and links to every page's markdown. */
export async function llmsTxt() {
  const locale = "en";
  const t = await translator(locale);
  // Path, name and one-line description of each page.
  const pages = [
    ["", "nav.home", "home.hero.sub"],
    ["/services/architecture", "data.services.architecture.title", "servicePages.architecture.metaDescription"],
    ["/services/interiors", "data.services.interiors.title", "servicePages.interiors.metaDescription"],
    ["/studio", "nav.studio", "metadata.studioDesc"],
    ["/projects", "nav.projects", "metadata.projectsDesc"],
    ["/contact", "nav.contact", "metadata.contactDesc"],
  ] as const;
  // Each service, linked to where it's described: its own page, or About.
  const services = SERVICES.map((key) => {
    const s = `data.services.${key}`;
    const name = link(t(`${s}.title`), markdownUrl(locale, servicePath(key)));
    return `${name} (${t(`${s}.tagline`)}): ${t(`${s}.summary`)}`;
  });
  const otherLanguages = await Promise.all(
    routing.locales
      .filter((language) => language !== locale)
      .map(async (language) => {
        const tl = await translator(language);
        const links = pages.map(([path, name]) => link(tl(name), markdownUrl(language, path)));
        return blocks(`## ${LANGUAGE_NAMES[language]}`, list(links));
      })
  );

  return `${blocks(
    `# ${SITE_NAME}`,
    `> ${t("llms.summary")}`,
    t("llms.markdown"),
    // llmstxt.org keeps headings for the H1 and the H2 link lists, so the
    // details before them are paragraphs and lists with bold labels.
    `**${t("footer.contact")}**`,
    contactDetails(t),
    t("llms.formOrEmail", { url: pageUrl(locale, "/contact"), email: CONTACT.email }),
    `**${t("nav.services")}**`,
    list(services),
    `**${t("llms.facts")}**`,
    list([
      t("llms.reply"),
      t("contact.form.privacy"),
      t("llms.languages"),
      t("llms.area", { countries: stat("countries") }),
    ]),
    `## ${t("footer.pages")}`,
    list(
      pages.map(
        ([path, name, description]) =>
          `${link(t(name), markdownUrl(locale, path))}: ${t(description)}`
      )
    ),
    `## ${t("nav.projects")}`,
    list(PROJECTS.map((project) => projectLine(t, locale, project))),
    ...otherLanguages,
    // "Optional" is llmstxt.org's name for links an agent can skip.
    "## Optional",
    list([`${link("llms-full.txt", `${SITE_URL}/llms-full.txt`)}: ${t("llms.fullTextDesc")}`])
  )}\n`;
}

/** /llms-full.txt: every English page in one file, for agents that read it all at once. */
export async function llmsFullTxt() {
  const pages = await Promise.all(PAGE_PATHS.map((path) => pageBody("en", path)));
  return `${pages.filter(Boolean).join("\n\n---\n\n")}\n`;
}
