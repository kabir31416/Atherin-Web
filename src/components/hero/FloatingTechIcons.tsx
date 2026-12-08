import { useEffect, useState } from "react";

type PngIcon = {
  name: string;
  src: string;
  position: { top: string; left?: string; right?: string };
  sizeClass: string;
  delay: number;
  floatDuration: number;
  glow: string;
};

const icons: PngIcon[] = [
  { name: "JavaScript", src: "/icons/js.png", position: { top: "18%", left: "10%" }, sizeClass: "w-12 h-12 sm:w-14 sm:h-14", delay: 0.0, floatDuration: 7.4, glow: "rgba(247,223,30,0.35)" },
  { name: "Python",     src: "/icons/python.png",     position: { top: "42%", left: "9%" },  sizeClass: "w-11 h-11 sm:w-13 sm:h-13", delay: 0.6, floatDuration: 8.6, glow: "rgba(56,189,248,0.30)" },
  { name: "WordPress",  src: "/icons/wordpress.png",  position: { top: "66%", left: "10%" }, sizeClass: "w-10 h-10 sm:w-12 sm:h-12", delay: 1.1, floatDuration: 9.2, glow: "rgba(96,165,250,0.28)" },

  { name: "React",      src: "/icons/linux.png",      position: { top: "20%", right: "10%" }, sizeClass: "w-12 h-12 sm:w-14 sm:h-14", delay: 0.3, floatDuration: 7.9, glow: "rgba(34,211,238,0.30)" },
  { name: "Node.js",    src: "/icons/nodejs.png",       position: { top: "44%", right: "9%" },  sizeClass: "w-10 h-10 sm:w-12 sm:h-12", delay: 1.0, floatDuration: 8.3, glow: "rgba(52,211,153,0.28)" },
  { name: "Tailwind",   src: "/icons/html.png",   position: { top: "68%", right: "10%" }, sizeClass: "w-11 h-11 sm:w-13 sm:h-13", delay: 1.6, floatDuration: 7.2, glow: "rgba(45,212,191,0.28)" },
];

const FloatingTechIcons = () => {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <>
      {icons.map((icon) => {
        const kf = `float_${icon.name.replace(/\W/g, "")}`;

        return (
          <div 
            key={icon.name}
            className={`absolute ${icon.sizeClass} z-10 pointer-events-none select-none`}
            style={{
              ...icon.position,
              opacity: ready ? 1 : 0,
              transform: ready ? "scale(1)" : "scale(0.92)",
              transition: "opacity 900ms ease, transform 900ms ease",
              transitionDelay: `${icon.delay * 220}ms`,
            }}
            >

            {/* Soft neon halo */}
            <div
              className="absolute inset-0 rounded-full blur-2xl opacity-70"
              style={{
                background: `radial-gradient(circle, ${icon.glow} 0%, transparent 72%)`,
                transform: "scale(1.6)",
                mixBlendMode: "screen",
              }}
            />

            {/* PNG icon */}
            <div
              className="relative w-full h-full hidden md:block "
              style={{
                animation: ready ? `${kf} ${icon.floatDuration}s ease-in-out infinite` : "none",
                animationDelay: `${icon.delay}s`,
                willChange: "transform",
                filter: `drop-shadow(0 0 12px ${icon.glow}) drop-shadow(0 10px 24px rgba(0,0,0,0.35))`,
              }}
            >
              <img
                src={icon.src}
                alt={icon.name}
                className="w-full h-full object-contain"
                draggable={false}
                loading="lazy"
              />
            </div>

            <style>{`
              @keyframes ${kf} {
                0%, 100% { transform: translate3d(0,0,0) rotate(0deg); }
                25% { transform: translate3d(0,-10px,0) rotate(1.2deg); }
                50% { transform: translate3d(0,-6px,0) rotate(-0.8deg); }
                75% { transform: translate3d(0,-14px,0) rotate(0.8deg); }
              }
            `}</style>
          </div>
        );
      })}
    </>
  );
};

export default FloatingTechIcons;
