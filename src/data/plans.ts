/** Hosting plans — preserved verbatim from the original pricing section. */
export interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  highlighted: boolean;
}

export const plans: Plan[] = [
  {
    name: "Starter",
    price: "$125",
    period: "fixed",
    description: "Perfect for personal projects and small websites.",
    features: [
      "1 Domain included",
      "5 GB NVMe Storage",
      "Unlimited Bandwidth",
      "Free SSL Certificate",
      "Priority 24/7 Support",
      "Email support",
      "99.9% Uptime SLA",
      "LiteSpeed Web Server",
      "Ruby, Python, NodeJS",
      "Unlimited Visitors Per Month",
    ],
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$200",
    period: "fixed",
    description: "Ideal for growing companies, businesses and agencies.",
    features: [
      "1 Domain included",
      "10 GB NVMe SSD Storage",
      "Unlimited Bandwidth",
      "Free SSL Certificate",
      "Priority 24/7 Support",
      "99.99% Uptime SLA",
      "Daily Backups",
      "Staging Environment",
      "LiteSpeed Web Server",
      "Unlimited Visitors Per Month",
    ],
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "$285",
    period: "fixed",
    description: "For large-scale applications and enterprises.",
    features: [
      "1 Domain included",
      "20 GB NVMe SSD Storage",
      "Unlimited Bandwidth",
      "Free SSL Certificate",
      "Dedicated Support Manager",
      "99.99% Uptime SLA",
      "Real-time Backups",
      "Multiple Staging Envs",
      "LiteSpeed Web Server",
      "Unlimited Visitors Per Month",
    ],
    highlighted: false,
  },
];
