import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import TechBadge from "./TechBadge";

const ProjectCard = ({ project }: { project: Project }) => {
  const content = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-ink-900">
        {project.image ? (
          <img
            src={project.image}
            alt={`${project.title} — ${project.category} project by Atherin`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="bg-grid-dark flex h-full items-center justify-center font-display text-2xl text-white/80">
            {project.title}
          </div>
        )}
      </div>
      <div className="flex items-start justify-between gap-4 px-1 pt-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-silver-500">
            {project.category}
            {project.year && ` · ${project.year}`}
          </p>
          <h3 className="mt-2 text-xl text-ink-900">{project.title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{project.summary}</p>
        </div>
        {project.url && (
          <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-ink-900 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2 px-1">
        {project.technologies.map((t) => (
          <TechBadge key={t} label={t} />
        ))}
      </div>
    </>
  );

  return project.url ? (
    <a href={project.url} target="_blank" rel="noopener noreferrer" className="group block">
      {content}
      <span className="sr-only"> (opens live project in a new tab)</span>
    </a>
  ) : (
    <article className="group">{content}</article>
  );
};

export default ProjectCard;
