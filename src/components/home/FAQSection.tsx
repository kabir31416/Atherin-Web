import { Link } from "react-router-dom";
import FAQList from "@/components/common/FAQList";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { generalFaqs } from "@/data/faqs";

const FAQSection = () => (
  <section id="faq" className="section" aria-labelledby="faq-title">
    <div className="container-site grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <SectionHeading
          index="06"
          eyebrow="FAQ"
          title={<span id="faq-title">Questions, answered.</span>}
          description={
            <>
              Looking for hosting or domain answers? See the{" "}
              <Link to="/pricing#hosting-faq" className="font-medium text-mist-100 underline underline-offset-4">
                hosting FAQ
              </Link>
              .
            </>
          }
        />
      </div>
      <Reveal className="lg:col-span-8" delay={80}>
        <FAQList items={generalFaqs} />
      </Reveal>
    </div>
  </section>
);

export default FAQSection;
