import { Button } from '@/components/ui/button';
import { Shield, Clock, Headphones } from 'lucide-react';
import FloatingTechIcons from '@/components/hero/FloatingTechIcons';
import HeroParticles from '@/components/hero/HeroParticles';

const trustChips = [
  { icon: Clock, label: '99.9% Uptime' },
  { icon: Headphones, label: '24/7 Support' },
  { icon: Shield, label: 'Secure by Design' },
];

const HeroSection = () => {
  const scrollToSection = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden bg-transparent">
      {/* Glow Blobs - soft purple/magenta orbs */}
      <div 
        className="absolute pointer-events-none"
        style={{
          width: '600px',
          height: '600px',
          top: '10%',
          left: '5%',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.25) 0%, transparent 10%)',
          filter: 'blur(80px)',
        }}
      />
      <div 
        className="absolute pointer-events-none"
        style={{
          width: '500px',
          height: '500px',
          top: '20%',
          right: '10%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, transparent 70%)',
          filter: 'blur(70px)',
        }}
      />
      <div 
        className="absolute pointer-events-none"
        style={{
          width: '400px',
          height: '400px',
          bottom: '25%',
          left: '30%',
          background: 'radial-gradient(circle, rgba(192, 132, 252, 0.18) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      {/* Subtle Grid Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(168, 85, 247, 0.25) 1px, transparent 1px),
            linear-gradient(90deg, rgba(168, 85, 247, 0.25) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)',
        }}
      />

      {/* Floating Tech Icons */}
      <FloatingTechIcons />

      {/* Perspective Grid Floor */}
      {/* <div className="hero-grid-floor" /> */}

      {/* Content */}
      <div className="container-custom relative z-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Main Headline */}
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold font-display leading-[1.1] tracking-tight animate-fade-up">
            <span className="text-foreground">Future-ready infrastructure for </span>
            <span className="gradient-text">modern businesses.</span>
          </h2>

          {/* Subtext */}
          <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-up stagger-1">
            Domains, Hosting, VPS, and Web Development built for speed, security, and scale.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center animate-fade-up stagger-2">
            <Button 
              variant="hero" 
              size="xl"
              onClick={() => scrollToSection('#contact')}
            >
              Get Started
            </Button>
            <Button 
              variant="heroOutline" 
              size="xl"
              onClick={() => scrollToSection('#pricing')}
            >
              View Plans
            </Button>
          </div>

          {/* Trust Chips */}
          <div className="mt-16 flex flex-wrap justify-center gap-4 animate-fade-up stagger-3">
            {trustChips.map((chip) => (
              <div 
                key={chip.label} 
                className="trust-chip transition-all duration-200 hover:border-[rgba(255,255,255,0.15)]"
              >
                <chip.icon size={16} className="text-primary" />
                <span className="text-muted-foreground">{chip.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </section>
  );
};

export default HeroSection;
