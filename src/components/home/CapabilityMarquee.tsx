import { services } from "@/data/services";

/** Continuous strip listing every service — a quick read of Atherin's breadth. */
const CapabilityMarquee = () => {
  const items = services.map((s) => s.title);
  return (
    <section aria-label="Services at a glance" className="border-y border-ink-900/[0.08] bg-white">
      <div className="group relative flex overflow-hidden py-5 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            className="flex shrink-0 animate-marquee items-center group-hover:[animation-play-state:paused]"
            aria-hidden={copy === 1}
          >
            {items.map((item) => (
              <li key={item} className="flex items-center whitespace-nowrap px-6 font-display text-lg font-medium tracking-tight text-ink-900 sm:text-xl">
                {item}
                <span className="ml-12 inline-block h-1.5 w-1.5 rounded-full bg-ember-500" aria-hidden="true" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
};

export default CapabilityMarquee;
