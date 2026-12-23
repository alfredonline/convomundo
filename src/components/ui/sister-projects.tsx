import { SISTER_PROJECTS } from "@/lib/constants";

type Project = keyof typeof SISTER_PROJECTS;

export function SisterProjects({
  title,
  projects = ["lingjo", "linguaTrackr"],
}: {
  title: string;
  projects?: Project[];
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-md">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      <ul className="space-y-3">
        {projects.map((key) => {
          const project = SISTER_PROJECTS[key];
          return (
            <li key={key} className="text-sm leading-relaxed text-slate-700">
              <a
                href={project.url}
                target="_blank"
                rel="noopener"
                className="font-semibold text-brand-orange-500 underline decoration-brand-orange-200 hover:text-brand-orange-600"
              >
                {project.name}
              </a>
              <span className="block">{project.description}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
