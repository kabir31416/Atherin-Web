import { useRef, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { accentRgb, type TeamMember } from "@/data/team";
import { cn } from "@/lib/utils";

interface TeamCardProps {
  member: TeamMember;
  index: number;
  total: number;
  /** Frame shape + proportion classes */
  frame: string;
  /** Extra classes for the parallax wrapper (depth etc.) */
  className?: string;
  onOpen: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Editorial portrait card. The whole card opens the profile dialog (stretched
 * button on the name). Hover devices get the colour/zoom/border reveal and
 * expertise tags on the image; touch devices always see the tags below.
 */
const TeamCard = ({ member, index, total, frame, className, onOpen }: TeamCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, { start: 1, end: 0 });
  const rgb = accentRgb[member.accent];

  return (
    <div ref={ref} className={cn("parallax", className)}>
      <article
        className="team-card group relative"
        style={{ ["--accent" as string]: rgb } as CSSProperties}
        aria-labelledby={`${member.id}-name`}
        id={member.id}
      >
        {/* Accent light behind the card */}
        <div
          className="pointer-events-none absolute -inset-8 -z-10 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          style={{ background: `radial-gradient(closest-side, rgba(${rgb},0.22), transparent)` }}
          aria-hidden="true"
        />

        <div className={cn("team-frame relative overflow-hidden bg-night-700", frame)}>
          <img
            src={member.image.srcSm}
            srcSet={`${member.image.srcSm} 480w, ${member.image.src} 800w`}
            sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
            alt={member.image.alt}
            width={480}
            height={600}
            loading="lazy"
            decoding="async"
            className="team-photo h-full w-full object-cover"
            style={{ objectPosition: member.image.position }}
          />
          {/* Accent light sweep + bottom shade */}
          <div
            className="pointer-events-none absolute inset-0 opacity-50 mix-blend-screen transition-opacity duration-700 group-hover:opacity-100"
            style={{ background: `linear-gradient(155deg, rgba(${rgb},0.35), transparent 50%)` }}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgba(9,9,13,0.92),transparent)]" aria-hidden="true" />

          {/* Expertise: slides up on hover devices */}
          <ul className="team-tags absolute inset-x-4 bottom-4 hidden flex-wrap gap-1.5 [@media(hover:hover)]:flex" aria-hidden="true">
            {member.expertise.slice(0, 4).map((t) => (
              <li key={t} className="rounded-full border border-white/15 bg-night-900/70 px-2.5 py-1 text-[11.5px] text-mist-200 backdrop-blur-md">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-mist-400">
            <p className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: `rgb(${rgb})`, boxShadow: `0 0 10px rgba(${rgb},0.9)` }} aria-hidden="true" />
              {member.role}
            </p>
            <span className="shrink-0" aria-hidden="true">
              {pad(index + 1)} / {pad(total)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-4">
          <h3 id={`${member.id}-name`} className="font-display text-[1.65rem] font-semibold leading-tight tracking-[-0.03em] text-mist-100">
            <button
              type="button"
              onClick={onOpen}
              aria-haspopup="dialog"
              className="text-left after:absolute after:-inset-2 after:z-10 after:rounded-[30px] after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-flare-500"
            >
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
                {member.name}
              </span>
              <span className="sr-only">: view profile</span>
            </button>
          </h3>
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-mist-100 transition-all duration-500 ease-out-expo group-hover:rotate-45 group-hover:border-transparent group-hover:bg-mist-100 group-hover:text-night-900"
              aria-hidden="true"
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 max-w-md text-[14.5px] leading-relaxed text-mist-300">{member.intro}</p>
          {/* Touch devices: tags are always visible */}
          <ul className="mt-4 flex flex-wrap gap-1.5 [@media(hover:hover)]:hidden">
            {member.expertise.slice(0, 4).map((t) => (
              <li key={t} className="rounded-full border border-white/10 px-2.5 py-1 text-[12px] text-mist-300">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
};

export default TeamCard;
