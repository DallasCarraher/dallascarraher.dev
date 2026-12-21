import { Projects } from "../components/console/screens";
import { getContributions } from "../content/github.server";
import type { Route } from "./+types/projects";

export function loader() {
  // Not awaited: the page renders at once and the graph streams in when GitHub answers.
  return {
    contributions: getContributions().catch((error) => {
      console.error("Error fetching GitHub contributions:", error);
      return null;
    }),
  };
}
export default function ProjectsRoute({ loaderData }: Route.ComponentProps) {
  return <Projects contributions={loaderData.contributions} />;
}
export function meta() {
  return [
    { title: "Projects — Dallas Carraher" },
    { name: "description", content: "Projects on Dallas Carraher’s personal website." },
  ];
}
