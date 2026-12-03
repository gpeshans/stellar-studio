import projectImages from "./project-images.json";
import type { Collaborator, Project, ProjectCategory, ProjectImage, ProjectType } from "./types";

/** The two kinds of work, in order: the Work page and its markdown list them so. */
export const PROJECT_CATEGORIES: ProjectCategory[] = ["architecture", "interiors"];

type ProjectEntry = Omit<Project, "cover" | "images" | "tile"> & {
  /** File name of the cover in public/images/projects/<slug>/. */
  cover: string;
  /** The photo on the Work page, cropped tall, and how far across to centre the crop. */
  tile: { file: string; x: string };
};

// Projects in display order. Images come from originals/projects/<slug>/ via
// `npm run images`; text is in messages/*.json under data.projects.<slug>.
const ENTRIES: ProjectEntry[] = [
  { slug: "gia-house", category: "architecture", type: "house", year: "2020", area: "500 m²", cover: "4.jpg", tile: { file: "1.jpg", x: "50%" } },
  { slug: "brash-fashion", category: "interiors", type: "boutique", year: "2022", area: "100 m²", cover: "4.jpg", tile: { file: "10.jpg", x: "50%" } },
  { slug: "alb-petrol", category: "architecture", type: "petrolStation", year: "2022", cover: "1.jpg", tile: { file: "1.jpg", x: "45%" } },
  { slug: "sv-weekend-house", category: "architecture", type: "weekendHouse", year: "2021", area: "100 m²", cover: "3.jpg", tile: { file: "2.jpg", x: "55%" } },
  // Interiors added 2026-11-27; their year, area and location are still to come.
  { slug: "gp-apartment", category: "interiors", type: "apartment", cover: "10.jpg", tile: { file: "0.jpg", x: "50%" } },
  { slug: "spk-apartment", category: "interiors", type: "apartment", cover: "1sp.jpg", tile: { file: "7sp.jpg", x: "50%" } },
  { slug: "mds-apartment", category: "interiors", type: "apartment", cover: "1mds.jpg", tile: { file: "1mds.jpg", x: "42%" } },
  { slug: "ae-kids-room", category: "interiors", type: "kidsRoom", cover: "2.jpg", tile: { file: "1.jpg", x: "55%" } },
  { slug: "dkk-apartment", category: "interiors", type: "apartment", cover: "1dk.jpg", tile: { file: "7dk.jpg", x: "50%" } },
  { slug: "js-kids-room", category: "interiors", type: "kidsRoom", cover: "1j.jpg", tile: { file: "2j.jpg", x: "50%" } },
  { slug: "kei-apartment", category: "interiors", type: "apartment", cover: "1kei.jpg", tile: { file: "4kei.jpg", x: "42%" } },
];

const IMAGES: Record<string, ProjectImage[]> = projectImages;

/** One image of a project by file name, e.g. projectImage("gia-house", "5.jpg"). */
export function projectImage(slug: string, file: string): ProjectImage {
  const image = IMAGES[slug]?.find((i) => i.src.endsWith(`/${file}`));
  if (!image) throw new Error(`${slug}: no image ${file}; run npm run images?`);
  return image;
}

export const PROJECTS: Project[] = ENTRIES.map(({ cover: coverFile, tile, ...entry }) => {
  const cover = projectImage(entry.slug, coverFile);
  const others = IMAGES[entry.slug].filter((image) => image !== cover);
  return {
    ...entry,
    cover,
    images: [cover, ...others],
    tile: { image: projectImage(entry.slug, tile.file), position: `${tile.x} 50%` },
  };
});

export function getProject(slug: string) {
  return PROJECTS.find((project) => project.slug === slug);
}

/** Who each kind of project is for. */
const USE_OF_TYPE: Record<ProjectType, "residential" | "commercial"> = {
  house: "residential",
  weekendHouse: "residential",
  apartment: "residential",
  kidsRoom: "residential",
  boutique: "commercial",
  petrolStation: "commercial",
};

/** What each filter on the Work page keeps, in the order they're shown. */
const FILTER_RULES = {
  architecture: (project: Project) => project.category === "architecture",
  interiors: (project: Project) => project.category === "interiors",
  residential: (project: Project) => USE_OF_TYPE[project.type] === "residential",
  commercial: (project: Project) => USE_OF_TYPE[project.type] === "commercial",
  houses: (project: Project) => project.type === "house" || project.type === "weekendHouse",
};

/** A Work page filter and the projects it shows. Label: messages projects.filters.<key>. */
export type ProjectFilter = { key: keyof typeof FILTER_RULES; slugs: string[] };

/**
 * The Work page's filters, taken from the projects we have: one that would
 * show nothing is left out, so new kinds of project bring their filter in.
 */
export const PROJECT_FILTERS: ProjectFilter[] = (
  Object.keys(FILTER_RULES) as ProjectFilter["key"][]
)
  .map((key) => ({ key, slugs: PROJECTS.filter(FILTER_RULES[key]).map(({ slug }) => slug) }))
  .filter(({ slugs }) => slugs.length > 0);

/**
 * The home page slideshow, in order: a photo of each project (its plain copy,
 * as the slideshow crops it) and where to centre the crop, on wide screens
 * and on phones.
 */
export const HOME_SLIDES = [
  { slug: "gp-apartment", file: "11.jpg", position: "50% 50%", phonePosition: "42% 50%" },
  { slug: "gia-house", file: "3.jpg", position: "50% 50%", phonePosition: "50% 50%" },
  { slug: "spk-apartment", file: "1sp.jpg", position: "50% 50%", phonePosition: "45% 50%" },
  { slug: "sv-weekend-house", file: "1.jpg", position: "50% 50%", phonePosition: "50% 50%" },
  { slug: "brash-fashion", file: "4.jpg", position: "50% 50%", phonePosition: "45% 50%" },
  { slug: "mds-apartment", file: "1mds.jpg", position: "50% 62%", phonePosition: "45% 50%" },
].map((slide) => ({ ...slide, image: projectImage(slide.slug, slide.file) }));

/** The project after this one, wrapping around: the "Next project" link. */
export function nextProject(slug: string) {
  const i = PROJECTS.findIndex((project) => project.slug === slug);
  return PROJECTS[(i + 1) % PROJECTS.length];
}

// Services in display order. Copy lives in messages/*.json under
// data.services.<key>, keyed by name so the languages can't drift out of order.
export const SERVICES = [
  "architecture",
  "interiors",
  "dayWithArchitect",
  "glowUp",
  "beforeYouBuy",
] as const;
export type ServiceKey = (typeof SERVICES)[number];

/**
 * Architecture and Interiors each have their own page, /services/<service>.
 * Their steps and questions in order; copy lives in messages/*.json under
 * servicePages.<service>, keyed by name.
 */
export const SERVICE_PAGES: Record<
  ProjectCategory,
  { steps: readonly string[]; faq: readonly string[] }
> = {
  architecture: {
    steps: ["quote", "concept", "documentation", "studies", "permit", "interiors"],
    faq: ["start", "duration", "coordination", "interiors", "outsideSkopje", "languages", "quote"],
  },
  interiors: {
    steps: ["quote", "visit", "concept", "design", "turnkey"],
    faq: ["difference", "underConstruction", "duration", "commercial", "refresh", "languages", "quote"],
  },
};

/** A service's anchor on the Services page, e.g. "day-with-architect". */
export function serviceAnchor(key: ServiceKey) {
  return key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** The image beside each main service on the home page. */
export const SERVICE_IMAGES: Record<ProjectCategory, ProjectImage> = {
  architecture: projectImage("gia-house", "5.jpg"),
  interiors: projectImage("mds-apartment", "1mds.jpg"),
};

/** Brankica's portrait on the Studio page. */
export const FOUNDER_PHOTO = "/images/studio/brankica.jpg";

// The figures on the Studio and home pages. Labels live in messages/*.json
// under stats.<key>.
export const STATS = [
  { key: "established", value: "2021" },
  { key: "projects", value: "40+" },
  { key: "countries", value: "6" },
  { key: "collaborators", value: "10+" },
] as const;

// Logos are black on transparent, trimmed to the artwork, with their pixel
// size, so the Studio page can scale them all to the same visual weight.
export const COLLABORATORS: Collaborator[] = [
  {
    name: "Lesnina Mi",
    url: "https://lesninami.com.mk/",
    logo: { src: "/images/collaborators/lesninami.png", width: 519, height: 144 },
  },
  {
    name: "Stamboliski Engineering",
    url: "https://www.instagram.com/stamboliski_engineering/",
    // The wordmark is small next to the column, so it needs a little more room.
    logo: { src: "/images/collaborators/stamboliski.png", width: 664, height: 205, scale: 1.12 },
  },
  {
    name: "FORU Studio",
    url: "https://www.forustudio.com/",
    logo: { src: "/images/collaborators/foru.png", width: 510, height: 96 },
  },
];
