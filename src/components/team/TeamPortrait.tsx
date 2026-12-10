import type { CSSProperties } from "react";
import { accentRgb, initialsOf, type TeamMember } from "@/data/team";
import { cn } from "@/lib/utils";

interface TeamPortraitProps {
  member: TeamMember;
  /** "sm" prefers the small file (cards, avatars); "lg" the large one (profile dialog) */
  size?: "sm" | "lg";
  /** Decorative uses get alt="" */
  decorative?: boolean;
  /** `sizes` attribute when both files exist */
  sizes?: string;
  eager?: boolean;
  className?: string;
}

/**
 * A member's photo, filling its (positioned, sized) parent. Until a photo is
 * added in src/data/team.ts, shows a monogram in the member's accent colour,
 * so no stock or demo imagery is ever used.
 */
const TeamPortrait = ({ member, size = "sm", decorative = false, sizes, eager = false, className }: TeamPortraitProps) => {
  const img = member.image;
  if (img?.src) {
    const small = img.srcSm || img.src;
    return (
      <img
        src={size === "sm" ? small : img.src}
        srcSet={img.srcSm ? `${img.srcSm} 480w, ${img.src} 800w` : undefined}
        sizes={img.srcSm ? sizes : undefined}
        alt={decorative ? "" : img.alt || `Portrait of ${member.name}`}
        width={size === "sm" ? 480 : 800}
        height={size === "sm" ? 600 : 1000}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={cn("absolute inset-0 h-full w-full object-cover", className)}
        style={{ objectPosition: img.position }}
      />
    );
  }

  const rgb = accentRgb[member.accent];
  return (
    <div
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : member.name}
      aria-hidden={decorative || undefined}
      className={cn("absolute inset-0 flex items-center justify-center overflow-hidden", className)}
      style={
        {
          containerType: "inline-size",
          background: `radial-gradient(120% 90% at 30% 15%, rgba(${rgb},0.55), transparent 60%), radial-gradient(90% 80% at 85% 100%, rgba(143,107,255,0.35), transparent 65%), #17171F`,
        } as CSSProperties
      }
    >
      <div className="bg-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(closest-side,#000,transparent)]" aria-hidden="true" />
      <span
        className="relative select-none font-display font-semibold leading-none tracking-[-0.06em] text-white/90"
        style={{ fontSize: "38cqw", textShadow: `0 10px 40px rgba(${rgb},0.55)` }}
        aria-hidden="true"
      >
        {initialsOf(member.name)}
      </span>
    </div>
  );
};

export default TeamPortrait;
