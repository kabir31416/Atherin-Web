import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import CTASection from "@/components/common/CTASection";
import Testimonials from "@/components/common/Testimonials";
import CapabilityMarquee from "@/components/home/CapabilityMarquee";
import FAQSection from "@/components/home/FAQSection";
import HeroSection from "@/components/home/HeroSection";
import IntroSection from "@/components/home/IntroSection";
import ProcessSection from "@/components/home/ProcessSection";
import ServicesOverview from "@/components/home/ServicesOverview";
import TechStackSection from "@/components/home/TechStackSection";
import WhySection from "@/components/home/WhySection";
import WorkSection from "@/components/home/WorkSection";
import { usePageMeta } from "@/hooks/use-page-meta";

/** Anchors from the previous one-page site that now live on their own routes. */
const legacyAnchors: Record<string, string> = {
  "#pricing": "/pricing",
  "#contact": "/contact",
  "#reviews": "/",
};

const Index = () => {
  const { hash } = useLocation();
  const navigate = useNavigate();

  usePageMeta({
    title: "Atherin — Software Development & Digital Technology Company",
    description:
      "Atherin builds websites, web applications, Android & iOS apps, custom software, e-commerce and automation — plus domains and hosting to run them.",
    path: "/",
  });

  useEffect(() => {
    if (legacyAnchors[hash]) navigate(legacyAnchors[hash], { replace: true });
  }, [hash, navigate]);

  return (
    <>
      <HeroSection />
      <CapabilityMarquee />
      <IntroSection />
      <ServicesOverview />
      <WhySection />
      <WorkSection />
      <TechStackSection />
      <ProcessSection />
      <Testimonials />
      <FAQSection />
      <CTASection />
    </>
  );
};

export default Index;
