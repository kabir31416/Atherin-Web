import { Link } from "react-router-dom";
import LegalPage, { type LegalSection } from "@/components/legal/LegalPage";
import { site } from "@/data/site";
import { usePageMeta } from "@/hooks/use-page-meta";

/*
 * This policy describes what this website actually does today. Update it whenever
 * the site's data handling changes (analytics, a new form provider, cookies…), and
 * have it reviewed by a legal adviser before relying on it.
 */
const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <p>
        This website ({site.url.replace("https://", "")}) is operated by {site.name}, {site.contact.address.join(", ")}. For anything about your
        personal data, contact us at <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
      </p>
    ),
  },
  {
    id: "what-we-collect",
    title: "Information you send us",
    body: (
      <>
        <p>We only receive personal information that you choose to send:</p>
        <ul>
          <li>
            <strong>Project enquiries.</strong> When you use the contact form, the details you enter (name, email, phone, the service you are interested in
            and your message) are either sent to our enquiry inbox or handed to your own email app or WhatsApp to send. We use them only to reply and to
            discuss your project.
          </li>
          <li>
            <strong>Email, phone and WhatsApp.</strong> If you contact us directly, we receive whatever you include in that message. WhatsApp messages are
            also subject to WhatsApp&rsquo;s own privacy policy.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "browsing",
    title: "Browsing this website",
    body: (
      <>
        <p>
          We do not use advertising or analytics trackers, and we do not set cookies for tracking. Like any website, the servers that deliver these
          pages may keep short-lived technical logs (such as IP address, time and requested page) for security and reliability.
        </p>
        <p>
          Our web fonts are loaded from Google Fonts, so your browser connects to Google&rsquo;s servers when a page loads. Google&rsquo;s privacy policy
          applies to that request.
        </p>
      </>
    ),
  },
  {
    id: "developer-lab",
    title: "Atherin Developer Lab",
    body: (
      <>
        <p>
          The <Link to="/tools">Developer Lab</Link> tools are built so that you share as little as possible:
        </p>
        <ul>
          <li>
            Tools marked <strong>Browser Processing</strong> run entirely on your device. What you type or paste — including tokens, passwords and keys —
            is never sent to us and never stored.
          </li>
          <li>
            Tools marked <strong>Server Processing</strong> send only what the tool needs, such as a domain name or URL, to the Lab API, which then
            contacts that site, public DNS resolvers or registry (RDAP) services to run the check. Results are returned to you and are not stored.
          </li>
          <li>
            To prevent abuse, the Lab API keeps your IP address in memory for about a minute for rate limiting. Its logs record only the time, the tool
            used, the result status and the duration — not what you entered.
          </li>
          <li>
            Your favourite tools and recently used tools are saved in your own browser&rsquo;s local storage (tool names only). You can clear them at any
            time by clearing this site&rsquo;s data in your browser.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Sharing and retention",
    body: (
      <>
        <p>
          We do not sell or rent personal information. We share it only with the services needed to run our business (for example our email and
          hosting providers), or when the law requires it.
        </p>
        <p>We keep enquiry correspondence for as long as needed to respond, deliver any agreed work and meet legal or accounting obligations.</p>
      </>
    ),
  },
  {
    id: "client-area",
    title: "Client Area and other sites",
    body: (
      <p>
        The <a href={site.clientAreaUrl}>Client Area</a> used for hosting, domains and billing is a separate system with its own terms and privacy
        information. Links to other websites are provided for convenience; their own policies apply there.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your choices and rights",
    body: (
      <p>
        You can ask us what personal information we hold about you, ask us to correct it, or ask us to delete it where we are not required to keep it.
        Email <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> and we will respond as soon as we can.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: <p>If the way this website handles information changes, we will update this page and the date at the top.</p>,
  },
];

const Privacy = () => {
  usePageMeta({
    title: "Privacy Policy",
    description: "How Atherin handles information sent through this website, the contact form and the Atherin Developer Lab.",
    path: "/privacy",
  });
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro={<p>What information this website receives, why, and how it is handled — in plain language.</p>}
      updated="2026-12-10"
      sections={sections}
    />
  );
};

export default Privacy;
