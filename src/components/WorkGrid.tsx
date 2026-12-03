import ProjectTile from "./ProjectTile";
import type { Project } from "@/lib/types";

/** Projects three to a row (two on phones), tall photos with their names beneath. */
export default function WorkGrid({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-wgap gap-y-rowgap md:grid-cols-3">
      {projects.map((project, i) => (
        <li key={project.slug}>
          {/* The first row is in view when the page opens. */}
          <ProjectTile project={project} eager={i < 3} />
        </li>
      ))}
    </ul>
  );
}
