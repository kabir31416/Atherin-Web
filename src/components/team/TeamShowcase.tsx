import { useState } from "react";
import { Info } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import { team, teamIsPlaceholder } from "@/data/team";
import { cn } from "@/lib/utils";
import TeamCard from "./TeamCard";
import TeamProfileDialog from "./TeamProfileDialog";

/**
 * Editorial layout slots, applied in order to the members in src/data/team.ts.
 * Each slot sets the grid placement, the stagger offset, the portrait frame
 * and the parallax depth, so the gallery reads as a composed spread rather than
 * a uniform grid. Members beyond the last slot reuse the slots from the start.
 */
const slots = [
  { place: "lg:col-span-5 lg:row-start-1", wrap: "lg:[--depth:-40px]", frame: "aspect-[4/5] rounded-t-[999px] rounded-b-[32px]" },
  { place: "lg:col-span-3 lg:col-start-7 lg:row-start-1 lg:mt-44", wrap: "lg:[--depth:-110px]", frame: "aspect-[3/4] rounded-[28px]" },
  { place: "lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:mt-10", wrap: "lg:[--depth:-60px]", frame: "aspect-[4/5] rounded-[32px] rounded-tl-[150px]" },
  { place: "lg:col-span-3 lg:col-start-2 lg:row-start-2 lg:mt-8", wrap: "lg:[--depth:-90px]", frame: "aspect-[3/4] rounded-[28px] rounded-tr-[120px]" },
  { place: "lg:col-span-4 lg:col-start-6 lg:row-start-2 lg:-mt-16", wrap: "lg:[--depth:-30px]", frame: "aspect-[5/4] rounded-[32px]" },
  { place: "lg:col-span-3 lg:col-start-10 lg:row-start-2 lg:mt-32", wrap: "lg:[--depth:-120px]", frame: "aspect-[4/5] rounded-t-[999px] rounded-b-[28px]" },
] as const;

const TeamShowcase = () => {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="people" className="section relative isolate scroll-mt-20 overflow-hidden" aria-labelledby="people-title">
      <div className="orb -z-10 right-[-20%] top-[20%] h-[50vmax] w-[50vmax]" style={{ ["--orb" as string]: "rgba(255,79,154,0.08)" }} aria-hidden="true" />
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <span className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              01 / The people
            </span>
            <h2 id="people-title" className="mt-6 text-display-xl font-semibold text-mist-100">
              Different minds.
              <br />
              <span className="text-outline">One</span> <em className="text-gradient-warm pr-2 font-serif font-normal italic">vision.</em>
            </h2>
          </Reveal>
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={120}>
            <p className="text-[15.5px] leading-relaxed text-mist-300">
              Designers, engineers and problem-solvers who plan, build and support every project together. Select anyone to read their profile.
            </p>
          </Reveal>
        </div>

        {teamIsPlaceholder && (
          <Reveal className="mt-10" delay={160}>
            <p className="inline-flex items-start gap-2.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-[13.5px] leading-relaxed text-mist-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-flare-400" aria-hidden="true" />
              Team profiles are being prepared. The names, portraits and biographies shown here are placeholders and will be replaced with our real team.
            </p>
          </Reveal>
        )}

        <ul className="mt-16 grid gap-x-6 gap-y-16 sm:grid-cols-2 sm:gap-x-8 lg:mt-24 lg:grid-cols-12 lg:gap-y-24" role="list">
          {team.map((member, i) => {
            const slot = slots[i % slots.length];
            return (
              <li key={member.id} className={cn(slot.place, i % 2 === 1 && "sm:max-lg:mt-16")}>
                <Reveal delay={(i % 3) * 110} variant="lift">
                  <TeamCard
                    member={member}
                    index={i}
                    total={team.length}
                    frame={slot.frame}
                    className={cn("[--depth:0px]", slot.wrap)}
                    onOpen={() => setOpen(i)}
                  />
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>

      <TeamProfileDialog members={team} index={open} onIndexChange={setOpen} />
    </section>
  );
};

export default TeamShowcase;
