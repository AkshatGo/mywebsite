import { capabilityGroups, interests } from "@/data/capabilities";
import { projects } from "@/data/projects";
import { research } from "@/data/research";
import { site } from "@/lib/site";

export interface TerminalLink {
  label: string;
  href: string;
}

export interface CommandResult {
  lines: string[];
  links?: TerminalLink[];
  clear?: boolean;
}

const HELP_LINES = [
  "available commands",
  "  about      who this is",
  "  projects   eight case studies",
  "  skills     disciplines and approach",
  "  research   current investigations",
  "  contact    channels that exist",
  "  clear      reset the session",
];

/**
 * Pure command interpreter. No shell, no evaluation, no side effects —
 * it only maps known words to content already in src/data.
 */
export function runCommand(raw: string): CommandResult {
  const input = raw.trim().toLowerCase();
  if (input.length === 0) return { lines: [] };

  const [command] = input.split(/\s+/);

  switch (command) {
    case "help":
      return { lines: HELP_LINES };

    case "about":
      return {
        lines: [
          site.positioning,
          site.tagline,
          site.description,
        ],
      };

    case "projects":
      return {
        lines: projects.map(
          (project) =>
            `${project.index}  ${project.title} — ${project.category}${
              project.contentStatus === "placeholder"
                ? "  [documentation pending]"
                : ""
            }`,
        ),
        links: projects.map((project) => ({
          label: `${project.index} ${project.title}`,
          href: `/work/${project.slug}`,
        })),
      };

    case "skills":
      return {
        lines: [
          ...capabilityGroups.flatMap((group) =>
            group.items.length > 0
              ? [`${group.label.toLowerCase()}: ${group.items.join(", ")}`]
              : [`${group.label.toLowerCase()}: awaiting verified stack`],
          ),
          `interests: ${interests.join(", ")}`,
        ],
      };

    case "research":
      return {
        lines: research.map(
          (entry) =>
            `${entry.kind.toUpperCase().padEnd(9)} ${entry.title} — ${entry.status}${
              entry.citation ? "" : " (no publication)"
            }`,
        ),
        links: research
          .filter((entry) => entry.projectSlug)
          .map((entry) => ({
            label: entry.title,
            href: `/work/${entry.projectSlug}`,
          }))
          .filter(
            (link, index, list) =>
              list.findIndex((item) => item.href === link.href) === index,
          ),
      };

    case "contact":
      return {
        lines: [
          site.links.email
            ? `email: ${site.links.email}`
            : "email: not published",
          `github: ${site.links.github}`,
          "form: enabled once a delivery channel is configured",
        ],
        links: [{ label: "GitHub profile", href: site.links.github }],
      };

    case "clear":
      return { lines: [], clear: true };

    default:
      return {
        lines: [
          `command not found: ${command}`,
          'type "help" for the available commands',
        ],
      };
  }
}
