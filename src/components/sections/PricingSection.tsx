import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';

const plans = [
  {
    name: 'Starter',
    price: '$125',
    period: '/fixed',
    description: 'Perfect for personal projects and small websites.',
    features: [
      '1 Domain included',
      '5 GB NVMe Storage',
      'Unlimited Bandwidth',
      'Free SSL Certificate',
      'Priority 24/7 Support',
      'Email support',
      '99.9% Uptime SLA',
      'LiteSpeed Web Server',
      'Ruby, Python, NodeJS',
      'Unlimited Visitors Per Month',
    ],
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$200',
    period: '/fixed',
    description: 'Ideal for growing company, businesses and agencies.',
    features: [
      '1 Domains included',
      '10 GB NVMe SSD Storage',
      'Unlimited Bandwidth',
      'Free SSL Certificate',
      'Priority 24/7 Support',
      '99.99% Uptime SLA',
      'Daily Backups',
      'Staging Environment',
      'LiteSpeed Web Server',
      'Unlimited Visitors Per Month',
    ],
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: '$285',
    period: '/fixed',
    description: 'For large-scale applications and enterprises.',
    features: [
      '1 Domains included',
      '20 GB NVMe SSD Storage',
      'Unlimited Bandwidth',
      'Free SSL Certificate',
      'Dedicated Support Manager',
      '99.99% Uptime SLA',
      'Real-time Backups',
      'Multiple Staging Envs',
      'LiteSpeed Web Server',
      'Unlimited Visitors Per Month',
    ],
    highlighted: false,
  },
];

const PricingSection = () => {
  return (
    <section id="pricing" className="section-padding relative bg-transparent hero">

      <div className="side-grid grid-left"></div>
      <div className="side-grid grid-right"></div>

      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">
            Simple, transparent{' '}
            <span className="gradient-text">pricing</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Choose the plan that fits your needs. Upgrade or downgrade at any time.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto items-start hero-content">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative glass-card-premium p-8 transition-all duration-300 ${
                plan.highlighted
                  ? 'card-highlighted md:scale-[1.02]'
                  : ''
              }`}
            >
              {/* Popular Badge */}
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="badge-popular">Most Popular</span>
                </div>
              )}

              {/* Plan Header */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold font-display mb-2 text-foreground">
                  {plan.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  {plan.description}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold font-display gradient-text">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
              </div>

              {/* Features */}
              <ul className="space-y-4 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <div 
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{
                        background: 'rgba(168, 85, 247, 0.15)',
                        border: '1px solid rgba(168, 85, 247, 0.25)',
                      }}
                    >
                      <Check size={12} className="text-primary" />
                    </div>
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Button
                variant="hero" 
                size="lg"
                className="w-full"
              >
                Choose {plan.name}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
