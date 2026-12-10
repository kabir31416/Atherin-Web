import CTASection from "@/components/common/CTASection";
import TeamHero from "@/components/team/TeamHero";
import TeamPhilosophy from "@/components/team/TeamPhilosophy";
import TeamShowcase from "@/components/team/TeamShowcase";
import { usePageMeta } from "@/hooks/use-page-meta";

const Team = () => {
  usePageMeta({
    title: "Our Team",
    description: "Meet the people behind Atherin — designers, engineers and problem-solvers combining creativity and technology to build meaningful digital experiences.",
    path: "/team",
  });

  return (
    <>
      <TeamHero />
      <TeamShowcase />
      <TeamPhilosophy />
      <div className="pt-24 sm:pt-32">
        <CTASection
          title={
            <>
              <span className="block">Want to build something</span>
              <span className="block">
                <em className="text-gradient pr-2 font-serif font-normal italic">great</em> together?
              </span>
            </>
          }
          description="Tell us about your idea. The same team you met here will help you plan it, build it and keep it running."
          ctaLabel="Start a Project"
        />
      </div>
    </>
  );
};

export default Team;
