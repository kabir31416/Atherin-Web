import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    question: 'How do I transfer my domain to Atherin?',
    answer: 'Transferring your domain is simple. Unlock your domain at your current registrar, obtain the EPP/authorization code, and initiate the transfer in your Atherin dashboard. Our team will guide you through the process, and transfers typically complete within 5-7 days.',
  },
  {
    question: 'What is your uptime guarantee?',
    answer: 'We offer a 99.9% uptime SLA for all hosting plans. Our infrastructure is built on redundant systems with automatic failover. If we fail to meet this guarantee, you\'ll receive service credits as outlined in our terms of service.',
  },
  {
    question: 'How does your support work?',
    answer: 'We provide 24/7 support via live chat, email, and phone. Our Starter plan includes email support with response times under 24 hours. Pro and Enterprise plans get priority support with average response times under 15 minutes.',
  },
  {
    question: 'Can I upgrade my VPS resources at any time?',
    answer: 'Absolutely! You can scale your VPS resources up or down at any time from your control panel. Upgrades are applied instantly without any downtime. Billing is prorated, so you only pay for what you use.',
  },
  {
    question: 'What is your web development process?',
    answer: 'Our development process starts with a discovery call to understand your requirements. We then create wireframes and designs for your approval. Once approved, we develop your site using modern technologies, followed by testing and deployment. You\'ll have dedicated project manager throughout.',
  },
  {
    question: 'How does billing work?',
    answer: 'We offer monthly and annual billing options. Annual plans come with a 20% discount. You can pay via credit card, PayPal, or bank transfer (Enterprise only). Invoices are sent at the beginning of each billing cycle.',
  },
];

const FAQSection = () => {
  return (
    <section id="faq" className="section-padding relative bg-transparent">

      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">
            Frequently asked{' '}
            <span className="gradient-text">questions</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Got questions? We've got answers. If you can't find what you're looking for, reach out to our support team.
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="glass-card-premium border-0 rounded-2xl px-6 transition-all duration-300"
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline py-6 hover:text-primary transition-colors">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-6 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
