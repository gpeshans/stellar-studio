import ProjectGrid from "./ProjectGrid";
import ProjectTile from "./ProjectTile";
import type { ProjectFilter } from "@/lib/data";
import type { Project } from "@/lib/types";

/**
 * Projects three to a row (two on phones), tall photos with their names
 * beneath, and on the Work page the filters above them.
 */
export default function WorkGrid({ projects, filters }: { projects: Project[]; filters?: ProjectFilter[] }) {
  // The tiles are rendered here, on the server; the grid only picks which to show.
  const tiles = projects.map((project, i) => ({
    slug: project.slug,
    // In view when the page opens: two rows on phones, the first row on wider screens.
    tile: <ProjectTile project={project} eager={i < 4} />,
  }));
  return <ProjectGrid tiles={tiles} filters={filters} />;
}
