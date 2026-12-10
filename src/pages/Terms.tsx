import { Link } from "react-router-dom";
import LegalPage, { type LegalSection } from "@/components/legal/LegalPage";
import { site } from "@/data/site";
import { usePageMeta } from "@/hooks/use-page-meta";

/*
 * General website terms. Project work, hosting and domains are governed by the
 * agreements and Client Area terms that apply to them. Have this page reviewed by
 * a legal adviser before relying on it.
 */
const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <p>
        These terms apply to your use of this website ({site.url.replace("https://", "")}), operated by {site.name}. By using the website you agree to
        them. If you do not agree, please do not use the website.
      </p>
    ),
  },
  {
    id: "information",
    title: "Information on this website",
    body: (
      <p>
        We aim to keep everything on this website accurate and up to date, but it is provided for general information. Service descriptions, plans and
        prices can change; the details in a written quote, proposal or order confirmation are what apply to your project or purchase.
      </p>
    ),
  },
  {
    id: "services",
    title: "Projects, hosting and domains",
    body: (
      <p>
        Development projects are governed by the proposal or agreement we make with you. Hosting, domain and billing services are provided through the{" "}
        <a href={site.clientAreaUrl}>Client Area</a> and are subject to the terms shown there.
      </p>
    ),
  },
  {
    id: "developer-lab",
    title: "Using the Developer Lab",
    body: (
      <>
        <p>
          The <Link to="/tools">Atherin Developer Lab</Link> is provided free of charge, as is, to help with development and troubleshooting. When you
          use it you agree that:
        </p>
        <ul>
          <li>You will only inspect domains, websites and systems that you own or are authorised to test.</li>
          <li>You will not use the tools to attack, overload, scan or gain unauthorised access to any system, or to get around the Lab&rsquo;s limits.</li>
          <li>Results may be incomplete or out of date, and should be checked before you rely on them for important decisions.</li>
        </ul>
        <p>We may limit, change or withdraw any tool at any time, including to protect the service from abuse.</p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    title: "Intellectual property",
    body: (
      <p>
        The Atherin name, logo, website design, text, graphics and code are owned by {site.name} or used with permission. You may not copy or reuse them
        without written permission, except for normal browsing and sharing links to our pages.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Liability",
    body: (
      <p>
        To the extent permitted by law, {site.name} is not liable for any loss arising from use of this website or the Developer Lab, or from reliance on
        their content. Nothing in these terms limits any liability that cannot be limited by law.
      </p>
    ),
  },
  {
    id: "links",
    title: "Links to other websites",
    body: <p>We link to other websites for convenience. We are not responsible for their content, availability or policies.</p>,
  },
  {
    id: "law",
    title: "Governing law",
    body: <p>These terms are governed by the laws of Bangladesh.</p>,
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: <p>We may update these terms from time to time. The date at the top of this page shows when they last changed.</p>,
  },
];

const Terms = () => {
  usePageMeta({
    title: "Terms & Conditions",
    description: "The terms that apply to using the Atherin website and the Atherin Developer Lab.",
    path: "/terms",
  });
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms & Conditions"
      intro={<p>The ground rules for using this website and the Atherin Developer Lab.</p>}
      updated="2026-12-10"
      sections={sections}
    />
  );
};

export default Terms;
