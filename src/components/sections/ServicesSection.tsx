import { Globe, Server, Cloud, Code, Brain, ShieldCheck, ArrowRight } from 'lucide-react';

const services = [
  {
    icon: Globe,
    title: 'Domain Registration',
    description: 'Secure your perfect domain with competitive pricing and free privacy protection.',
    comingSoon: false,
  },
  {
    icon: Server,
    title: 'Web Hosting',
    description: 'Lightning-fast SSD hosting with 99.9% uptime guarantee and one-click installs.',
    comingSoon: false,
  },
  {
    icon: Cloud,
    title: 'VPS Hosting',
    description: 'Scalable virtual private servers with full root access and dedicated resources.',
    comingSoon: false,
  },
  {
    icon: Code,
    title: 'Web Development',
    description: 'Custom websites and applications built with modern technologies and best practices.',
    comingSoon: false,
  },
  {
    icon: Brain,
    title: 'Machine Learning Solutions',
    description: 'AI-powered solutions to automate and optimize your business operations.',
    comingSoon: true,
  },
  {
    icon: ShieldCheck,
    title: 'Cyber Security Services',
    description: 'Comprehensive security audits, penetration testing, and threat protection.',
    comingSoon: true,
  },
];

const ServicesSection = () => {
  return (
    <section id="services" className="section-padding relative bg-transparent">

      {/* LEFT – Triangle */}
  <img
    src="/src/icons/triangle.svg"
    alt=""
    aria-hidden="true"
    className="
      pointer-events-none absolute 
      left-6 top-28
      w-14 sm:w-20 lg:w-28
      opacity-90
      animate-float-slow
    "
    style={{
      filter:
        "drop-shadow(0 0 18px rgba(168,85,247,0.35)) drop-shadow(0 0 44px rgba(236,72,153,0.18))",
    }}
  />

  {/* RIGHT – Square */}
  <img
    src="/src/icons/square.svg"
    alt=""
    aria-hidden="true"
    className="
      pointer-events-none absolute 
      right-8 top-36
      w-14 sm:w-20 lg:w-28
      opacity-90
      animate-float-slow-reverse
    "
    style={{
      filter:
        "drop-shadow(0 0 18px rgba(34,211,238,0.30)) drop-shadow(0 0 46px rgba(59,130,246,0.18))",
    }}
  />
      
      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display">
            Everything you need to{' '}
            <span className="gradient-text">succeed online</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            From domain registration to enterprise infrastructure, we've got you covered.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => (
            <div
              key={service.title}
              className="glass-card-premium p-8 group transition-all duration-300"
            >
              {/* Coming Soon Badge */}
              {service.comingSoon && (
                <div className="mb-4">
                  <span className="badge-coming-soon">Coming Soon</span>
                </div>
              )}

              {/* Icon */}
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-105"
                style={{
                  background: 'rgba(168, 85, 247, 0.1)',
                  border: '1px solid rgba(168, 85, 247, 0.2)',
                }}
              >
                <service.icon size={24} className="text-primary" />
              </div>

              {/* Content */}
              <h3 className="text-xl font-semibold font-display mb-3 text-foreground">
                {service.title}
              </h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {service.description}
              </p>

              {/* Learn More Link */}
              <button className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors group/link">
                Learn more
                <ArrowRight size={16} className="group-hover/link:translate-x-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
