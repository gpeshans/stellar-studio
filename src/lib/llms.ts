import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { CONTACT } from "./contact";
import {
  COLLABORATORS,
  FEATURED_PROJECTS,
  PROJECT_CATEGORIES,
  PROJECTS,
  SERVICE_PAGES,
  SERVICES,
  STATS,
  getProject,
  type ServiceKey,
} from "./data";
import {
  ENQUIRY_TOPICS,
  QUOTE_SERVICES,
  contactHref,
  isQuoteService,
  type QuoteService,
} from "./enquiry";
import { QUOTE_FORMS, type QuoteField } from "./quote";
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
const LANGUAGE_NAMES: Record<string, string> = { en: "English", mk: "Македонски" };

/** Every page's path after the locale ("" is home), in llms-full.txt's order. */
export const PAGE_PATHS = [
  "",
  "/services",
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
    [SITE_NAME, t("llms.address"), CONTACT.email, CONTACT.phone, t("footer.hours")].join(" · "),
    link(t("llms.overview"), `${SITE_URL}/llms.txt`)
  );
}

/** How to reach the studio, as the Contact page lists it. */
function contactDetails(t: Translator) {
  const label = (key: string) => `**${t(`contact.studio.${key}`)}**`;
  return blocks(
    t("contact.studio.note"),
    list([
      `${label("address")}: ${t("llms.address")}`,
      `${label("hours")}: ${t("footer.hours")}`,
      `${label("email")}: ${CONTACT.email}`,
      `${label("phone")}: ${CONTACT.phone}`,
      `**${t("llms.map")}**: ${CONTACT.mapsUrl}`,
      `${label("follow")}: ${CONTACT.social.map(({ name, url }) => link(name, url)).join(", ")}`,
    ])
  );
}

/** The "Planning a house…?" invitation that ends the home and services pages. */
function contactCta(t: Translator, locale: string) {
  return blocks(
    `## ${t("services.ctaHeading")}`,
    t("services.ctaSub"),
    link(t("services.requestQuote"), markdownUrl(locale, "/contact"))
  );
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

/** Where a service is described: its own page, or the Services page. */
function servicePath(key: ServiceKey) {
  return isQuoteService(key) ? `/services/${key}` : "/services";
}

/** The Contact page link that opens a service's form, as the site's buttons do. */
function contactUrl(locale: string, service: ServiceKey) {
  const { pathname, query, hash } = contactHref(service);
  return `${pageUrl(locale, pathname)}?service=${query.service}#${hash}`;
}

/** One question of a quote form, with its choices. */
function quoteQuestion(t: Translator, key: string, field: QuoteField) {
  const label = `**${t(`${key}.label`)}**`;
  const option = (name: string) => t(`${key}.options.${name}`);
  switch (field.kind) {
    case "choice":
      if (field.described) {
        const described = field.options.map(
          (name) => `  - ${option(name)}: ${t(`${key}.descriptions.${name}`)}`
        );
        return `${label}:\n${described.join("\n")}`;
      }
      return `${label}: ${field.options.map(option).join("; ")}`;
    case "multi": {
      const hint = t.has(`${key}.hint`) ? ` (${t(`${key}.hint`)})` : "";
      return `${label}${hint}: ${field.options.map(option).join("; ")}`;
    }
    case "text":
      return t.has(`${key}.placeholder`) ? `${label} (${t(`${key}.placeholder`)})` : label;
    case "area":
      return `${label} (m²)`;
  }
}

async function homePage(locale: string) {
  const t = await translator(locale);
  const services = SERVICES.map(
    (key) =>
      `${link(t(`data.services.${key}.title`), markdownUrl(locale, servicePath(key)))}: ` +
      t(`data.services.${key}.summary`)
  );

  return blocks(
    header(t, locale, "", SITE_NAME),
    `> ${t("home.hero.title")}`,
    t("home.hero.sub"),
    `## ${t("home.intro.heading")}`,
    t("home.intro.paragraph"),
    stats(t),
    `## ${t("home.featuredProjects")}`,
    t("home.featuredProjectsSub"),
    list(FEATURED_PROJECTS.map((project) => projectLine(t, locale, project))),
    link(t("common.allProjects"), markdownUrl(locale, "/projects")),
    `## ${t("home.services")}`,
    list(services),
    contactCta(t, locale)
  );
}

async function servicesPage(locale: string) {
  const t = await translator(locale);
  const service = (key: ServiceKey) => {
    const s = `data.services.${key}`;
    const points: string[] = t.has(`${s}.points`) ? t.raw(`${s}.points`) : [];
    const options: { title: string; desc: string }[] = t.has(`${s}.options`)
      ? t.raw(`${s}.options`)
      : [];
    const cta = isQuoteService(key) ? "services.requestQuote" : "services.sendEnquiry";
    return blocks(
      `## ${t(`${s}.title`)}`,
      `*${t(`${s}.tagline`)}*`,
      t(`${s}.audience`),
      t(`${s}.desc`),
      points.length > 0 && list(points),
      options.length > 0 && list(options.map(({ title, desc }) => `**${title}**: ${desc}`)),
      isQuoteService(key) && link(t("home.serviceLink"), markdownUrl(locale, servicePath(key))),
      link(t(cta), contactUrl(locale, key))
    );
  };

  return blocks(
    header(t, locale, "/services", pageTitle(t("metadata.servicesTitle"))),
    `> ${t("services.title")}`,
    t("services.sub"),
    ...SERVICES.map(service),
    contactCta(t, locale)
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
  return blocks(
    header(t, locale, "/studio", pageTitle(t("metadata.studioTitle"))),
    `## ${t("studio.founder.name")} — ${t("studio.founder.role")}`,
    t("studio.founder.paragraph1"),
    t("studio.founder.paragraph2"),
    stats(t),
    `> ${t("studio.tagline")}`,
    t("studio.paragraph1"),
    t("studio.paragraph2"),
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
  const quote = "contact.quote";
  const formOrEmail = (hash: string) =>
    t("llms.formOrEmail", {
      url: `${pageUrl(locale, "/contact")}#${hash}`,
      email: CONTACT.email,
    });
  const quoteForm = (service: (typeof QUOTE_SERVICES)[number]) => {
    const questions = QUOTE_FORMS[service].steps.flatMap((step) =>
      step.fields.map((field) =>
        quoteQuestion(t, `${quote}.${service}.fields.${field.name}`, field)
      )
    );
    return blocks(
      `### ${t(`${quote}.tabs.${service}`)}`,
      t(`${quote}.${service}.intro`),
      list(questions)
    );
  };
  const topics = ENQUIRY_TOPICS.map((topic) =>
    topic === "other" ? t("contact.enquiry.other") : t(`data.services.${topic}.title`)
  );

  return blocks(
    header(t, locale, "/contact", pageTitle(t("metadata.contactTitle"))),
    `> ${t("contact.title")}`,
    t("contact.intro"),
    `## ${t(`${quote}.label`)}`,
    `${t(`${quote}.note`)} ${formOrEmail("quote")}`,
    ...QUOTE_SERVICES.map(quoteForm),
    `### ${t(`${quote}.details`)}`,
    list([
      [t("contact.form.name"), t("contact.form.email"), t("contact.form.phone")].join(", "),
      `${t(`${quote}.attachment`)}: ${t(`${quote}.attachmentHint`)}`,
      t("contact.form.message"),
    ]),
    `## ${t("contact.enquiry.label")}`,
    `${t("contact.enquiry.intro")} ${formOrEmail("enquiry")}`,
    list([
      `**${t("contact.enquiry.topic")}**: ${topics.join("; ")}`,
      [t("contact.form.name"), t("contact.form.email"), t("contact.form.phoneOptional")].join(", "),
      t("contact.enquiry.message"),
    ]),
    `## ${t("contact.studio.title")}`,
    contactDetails(t)
  );
}

/** A page's markdown without the footer, or null if there's no such page. */
async function pageBody(locale: string, path: string) {
  switch (path) {
    case "":
      return homePage(locale);
    case "/services":
      return servicesPage(locale);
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
    ["/services", "nav.services", "metadata.servicesDesc"],
    ["/services/architecture", "data.services.architecture.title", "servicePages.architecture.metaDescription"],
    ["/services/interiors", "data.services.interiors.title", "servicePages.interiors.metaDescription"],
    ["/studio", "nav.studio", "metadata.studioDesc"],
    ["/projects", "nav.projects", "metadata.projectsDesc"],
    ["/contact", "nav.contact", "metadata.contactDesc"],
  ] as const;
  const services = SERVICES.map((key) => {
    const s = `data.services.${key}`;
    return `${t(`${s}.title`)} (${t(`${s}.tagline`)}): ${t(`${s}.summary`)}`;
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
    `### ${t("footer.contact")}`,
    contactDetails(t),
    `### ${t("nav.services")}`,
    list(services),
    `### ${t("llms.facts")}`,
    list([
      t("contact.quote.note"),
      t("contact.enquiry.intro"),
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
    `## ${t("llms.fullText")}`,
    list([`${link("llms-full.txt", `${SITE_URL}/llms-full.txt`)}: ${t("llms.fullTextDesc")}`])
  )}\n`;
}

/** /llms-full.txt: every English page in one file, for agents that read it all at once. */
export async function llmsFullTxt() {
  const pages = await Promise.all(PAGE_PATHS.map((path) => pageBody("en", path)));
  return `${pages.filter(Boolean).join("\n\n---\n\n")}\n`;
}
