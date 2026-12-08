import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import TechBadge from "./TechBadge";

interface Props {
  project: Project;
  /** grid: compact card · editorial/reverse: large preview with side copy */
  layout?: "grid" | "editorial" | "reverse";
}

const ProjectCard = ({ project, layout = "grid" }: Props) => {
  const editorial = layout !== "grid";

  const preview = (
    <div className={cn("relative overflow-hidden rounded-[24px] border border-white/[0.08] bg-night-800", editorial ? "aspect-[16/10] lg:col-span-8" : "aspect-[16/10]", layout === "reverse" && "lg:order-2")}>
      {project.image ? (
        <img
          src={project.image}
          alt={`${project.title} — ${project.category} project by Atherin`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-[transform,filter] [transition-duration:1200ms] ease-out-expo group-hover:scale-[1.04] group-hover:brightness-110"
        />
      ) : (
        <div className="bg-grid flex h-full items-center justify-center font-display text-3xl text-mist-200">{project.title}</div>
      )}
    </div>
  );

  const copy = (
    <div className={cn(editorial ? "flex flex-col justify-end lg:col-span-4" : "px-1 pt-5", layout === "reverse" && "lg:order-1")}>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mist-400">
        {project.category}
        {project.year && ` · ${project.year}`}
      </p>
      <h3 className={cn("mt-3 text-mist-100", editorial ? "text-3xl sm:text-4xl" : "text-xl")}>{project.title}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-mist-300">{project.summary}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {project.technologies.map((t) => (
          <TechBadge key={t} label={t} />
        ))}
      </div>
      {project.url && (
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-mist-100">
          View project
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-flare-400" aria-hidden="true" />
        </span>
      )}
    </div>
  );

  const inner = (
    <div className={cn(editorial && "grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10")}>
      {preview}
      {copy}
    </div>
  );

  return project.url ? (
    <a href={project.url} target="_blank" rel="noopener noreferrer" className="group block">
      {inner}
      <span className="sr-only"> (opens live project in a new tab)</span>
    </a>
  ) : (
    <article className="group">{inner}</article>
  );
};

export default ProjectCard;
