import { useState } from 'react';

const generateParticles = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    size: Math.random() * 2.5 + 1,
    delay: Math.random() * 5,
    duration: Math.random() * 10 + 15,
    opacity: Math.random() * 0.3 + 0.15,
  }));
};

const HeroParticles = () => {
  const [particles] = useState(() => generateParticles(20));

  return (
    <>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full bg-primary/40"
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              opacity: particle.opacity,
              animation: `particleFloat ${particle.duration}s ease-in-out infinite`,
              animationDelay: `${particle.delay}s`,
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes particleFloat {
          0%, 100% {
            transform: translate(0, 0);
          }
          25% {
            transform: translate(8px, -15px);
          }
          50% {
            transform: translate(-4px, -8px);
          }
          75% {
            transform: translate(12px, -20px);
          }
        }
      `}</style>
    </>
  );
};

export default HeroParticles;
