import { Zap, Shield, Layers, HeadphonesIcon } from 'lucide-react';

const valueProps = [
  {
    icon: Zap,
    title: 'Performance-first Stack',
    description: 'Built on cutting-edge infrastructure with NVMe SSDs, latest-gen processors, and global CDN for blazing-fast performance.',
  },
  {
    icon: Shield,
    title: 'Security & Backups',
    description: 'Enterprise-grade security with DDoS protection, SSL certificates, automated backups, and 24/7 monitoring.',
  },
  {
    icon: Layers,
    title: 'Scalable Infrastructure',
    description: 'Seamlessly scale from startup to enterprise. Upgrade resources instantly without any downtime.',
  },
  {
    icon: HeadphonesIcon,
    title: 'Expert Support',
    description: 'Our team of certified professionals is available 24/7 to help you with any technical challenges.',
  },
];

const WhyAtherinSection = () => {
  return (
    <section id="why-atherin" className="section-padding relative bg-transparent">

      <div className="container-custom relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display leading-tight">
              Why choose{' '}
              <span className="gradient-text">Atherin?</span>
            </h2>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              We combine cutting-edge technology with exceptional support to deliver infrastructure that powers your success.
            </p>

            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-8">
              <div>
                <div className="text-3xl font-bold font-display gradient-text">99.9%</div>
                <div className="text-sm text-muted-foreground mt-1">Uptime</div>
              </div>
              <div>
                <div className="text-3xl font-bold font-display gradient-text">50ms</div>
                <div className="text-sm text-muted-foreground mt-1">Avg. Response</div>
              </div>
              <div>
                <div className="text-3xl font-bold font-display gradient-text">10K+</div>
                <div className="text-sm text-muted-foreground mt-1">Happy Clients</div>
              </div>
            </div>
          </div>

          {/* Right Content - Value Props Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {valueProps.map((prop) => (
              <div
                key={prop.title}
                className="glass-card-premium p-6 transition-all duration-300 group"
              >
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-105"
                  style={{
                    background: 'rgba(168, 85, 247, 0.1)',
                    border: '1px solid rgba(168, 85, 247, 0.2)',
                  }}
                >
                  <prop.icon size={24} className="text-primary" />
                </div>
                <h3 className="text-lg font-semibold font-display mb-2 text-foreground">
                  {prop.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {prop.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyAtherinSection;
