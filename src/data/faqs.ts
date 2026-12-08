export interface FAQ {
  question: string;
  answer: string;
}

/** General questions shown on the home page. */
export const generalFaqs: FAQ[] = [
  {
    question: "What does Atherin do?",
    answer:
      "Atherin is a software development and digital technology company. We build websites, web applications, Android & iOS apps and custom software, set up e-commerce and business automation, and provide the domains, hosting and servers to run them — so you can work with one partner from idea to launch and beyond.",
  },
  {
    question: "How do we start a project together?",
    answer:
      "Tell us about your idea through the contact form, email or WhatsApp. We'll discuss your goals and requirements, then share a proposal covering scope, timeline and cost before any work begins.",
  },
  {
    question: "How much does a website, app or software project cost?",
    answer:
      "Every project is different, so pricing depends on scope, features and integrations. Once we understand what you need, we'll give you a clear quote. Hosting plans have fixed prices listed on our pricing page.",
  },
  {
    question: "Can you improve or extend my existing website or system?",
    answer:
      "Yes. We can redesign, migrate, optimise or add features to existing websites, WordPress sites and applications, as well as integrate them with the tools you already use.",
  },
  {
    question: "Do you provide support after launch?",
    answer:
      "Yes. Our maintenance and technical support service covers updates, bug fixes, backups, performance checks and new features as your business grows.",
  },
];

/** Hosting & domain questions shown on the pricing page. */
export const hostingFaqs: FAQ[] = [
  {
    question: "How do I transfer my domain to Atherin?",
    answer:
      "Unlock your domain at your current registrar, obtain the EPP/authorisation code, and start the transfer from the Atherin client area. Our team can guide you through the process; transfers typically complete within 5–7 days.",
  },
  {
    question: "What uptime do your hosting plans include?",
    answer:
      "The Starter plan includes a 99.9% uptime SLA, and the Pro and Enterprise plans include a 99.99% uptime SLA.",
  },
  {
    question: "Which languages and technologies do the plans support?",
    answer:
      "All plans run on LiteSpeed web servers with NVMe storage and free SSL. The Starter plan lists Ruby, Python and Node.js support — contact us if you need a specific stack.",
  },
  {
    question: "Where do I manage my services and invoices?",
    answer:
      "Existing customers can manage domains, hosting services and billing from the Atherin client area at client.atherin.cc.",
  },
];
