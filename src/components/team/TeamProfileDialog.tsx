import { useEffect, useRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import SocialIcon from "@/components/common/SocialIcon";
import { accentRgb, teamIsPlaceholder, type TeamMember } from "@/data/team";

interface TeamProfileDialogProps {
  members: TeamMember[];
  /** Index of the open member, or null when closed */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Reusable profile view: large portrait, role, biography, skills, social links, prev/next. */
const TeamProfileDialog = ({
  members,
  index,
  onIndexChange,
}: TeamProfileDialogProps) => {
  const member = index === null ? null : members[index];
  const go = (delta: number) =>
    index !== null &&
    onIndexChange((index + delta + members.length) % members.length);
  const socials = member?.socials.filter((s) => s.href) ?? [];
  const isOpen = member !== null;
  // No Radix trigger here (cards open it), so remember the opener and return focus to it on close.
  const opener = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (isOpen && !opener.current) opener.current = document.activeElement as HTMLElement | null;
  }, [isOpen]);

  return (
    <DialogPrimitive.Root
      open={member !== null}
      onOpenChange={(o) => !o && onIndexChange(null)}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-night-950/80 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        {member && (
          <DialogPrimitive.Content
            className="fixed inset-0 z-[60] flex items-end justify-center outline-none sm:items-center sm:p-6"
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              closeRef.current?.focus();
            }}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              opener.current?.focus();
              opener.current = null;
            }}
            onPointerDown={(e) => {
              // The content box covers the viewport so the panel can be centred without transforms:
              // a press on the empty area around the panel closes it, like the overlay would.
              if (e.target === e.currentTarget) onIndexChange(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(1);
              if (e.key === "ArrowLeft") go(-1);
            }}
          >
            <div className="relative max-h-[92dvh] w-full animate-fade-up overflow-y-auto rounded-t-[28px] border border-white/10 bg-night-800 shadow-panel sm:w-[min(1040px,100%)] sm:rounded-[32px]">
              <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <div className="relative aspect-[4/3] overflow-hidden bg-night-700 md:aspect-auto md:min-h-[560px]">
                  <img
                    key={member.id}
                    src={member.image.src}
                    alt={member.image.alt}
                    width={800}
                    height={1000}
                    decoding="async"
                    className="absolute inset-0 h-full w-full animate-fade-up object-cover"
                    style={{ objectPosition: member.image.position }}
                  />
                  <div
                    className="absolute inset-0 mix-blend-screen"
                    style={{
                      background: `linear-gradient(160deg, rgba(${accentRgb[member.accent]},0.3), transparent 50%)`,
                    }}
                    aria-hidden="true"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(to_top,#111116,transparent)] md:hidden"
                    aria-hidden="true"
                  />
                </div>

                <div className="relative flex flex-col p-6 sm:p-10">
                  <div className="flex flex-wrap items-center justify-between gap-3 pr-12">
                    <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em] text-mist-400">
                      Profile {pad(index + 1)} / {pad(members.length)}
                    </span>
                    {teamIsPlaceholder && (
                      <span className="whitespace-nowrap rounded-full border border-flare-500/30 bg-flare-500/10 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-flare-300">
                        Placeholder profile
                      </span>
                    )}
                  </div>

                  <DialogPrimitive.Title className="mt-6 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-mist-100">
                    {member.name}
                  </DialogPrimitive.Title>
                  <p className="mt-3 flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.16em] text-mist-300">
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        background: `rgb(${accentRgb[member.accent]})`,
                        boxShadow: `0 0 10px rgba(${accentRgb[member.accent]},0.9)`,
                      }}
                      aria-hidden="true"
                    />
                    {member.role}
                  </p>

                  <DialogPrimitive.Description asChild>
                    <div className="mt-7 space-y-4 text-[15.5px] leading-relaxed text-mist-300">
                      {member.bio.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </DialogPrimitive.Description>

                  <h3 className="eyebrow mt-8">Skills & expertise</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {member.expertise.map((t) => (
                      <li
                        key={t}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[13px] text-mist-200"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>

                  {socials.length > 0 && (
                    <ul className="mt-8 flex gap-2">
                      {socials.map((s) => (
                        <li key={s.label}>
                          <a
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${member.name} on ${s.label}`}
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-mist-200 transition-colors hover:border-flare-500 hover:text-mist-50"
                          >
                            <SocialIcon label={s.label} className="h-4 w-4" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto pt-10">
                    <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
                      <button
                        type="button"
                        onClick={() => go(-1)}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-[13px] font-medium text-mist-200 transition-colors hover:border-white/25 hover:text-mist-50"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={() => go(1)}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-[13px] font-medium text-mist-200 transition-colors hover:border-white/25 hover:text-mist-50"
                      >
                        Next
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <DialogPrimitive.Close ref={closeRef} className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-night-900/70 text-mist-100 backdrop-blur-md transition-colors hover:bg-mist-100 hover:text-night-900 sm:right-6 sm:top-6">
                <X className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Close profile</span>
              </DialogPrimitive.Close>
            </div>
          </DialogPrimitive.Content>
        )}
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default TeamProfileDialog;
