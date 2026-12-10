import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Faint network topology: hairline "circuit" connections between data nodes.
 * A few nodes pulse (orange / violet) and small data packets travel along
 * selected routes. Pure SVG + SMIL, decorative, static under reduced motion.
 */
const nodes: [number, number][] = [
  [40, 60], [180, 30], [300, 110], [120, 180], [260, 230], [420, 60], [520, 170],
  [380, 280], [600, 70], [700, 210], [560, 320], [760, 330], [820, 110], [200, 320],
];
const links: [number, number][] = [
  [0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [2, 5], [5, 6], [4, 7], [6, 7], [5, 8],
  [8, 9], [6, 9], [7, 10], [9, 11], [10, 11], [8, 12], [9, 12], [3, 13], [13, 7],
];
const hot: Record<number, string> = { 2: "#FF743D", 6: "#8F6BFF", 9: "#FF4F9A" };
/** Links that carry a travelling packet, with its colour */
const packets: [number, string][] = [
  [5, "#FF743D"],
  [10, "#8F6BFF"],
  [3, "#FF4F9A"],
  [15, "#FF743D"],
];

const route = (i: number) => {
  const [a, b] = links[i];
  const [x1, y1] = nodes[a];
  const [x2, y2] = nodes[b];
  return `M${x1} ${y1} H${x2} V${y2}`;
};

const NetworkBackdrop = ({ className, tone = "dark" }: { className?: string; tone?: "light" | "dark" }) => {
  const line = tone === "light" ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.075)";
  const dot = tone === "light" ? "#737380" : "#45454F";
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 860 360" className={cn("pointer-events-none", className)} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <g className="trace" fill="none" stroke={line} strokeWidth="1">
        {links.map(([a, b], i) => {
          const [x1, y1] = nodes[a];
          const [x2, y2] = nodes[b];
          const len = Math.abs(x2 - x1) + Math.abs(y2 - y1);
          return <path key={i} d={route(i)} style={{ ["--len" as string]: Math.ceil(len + 4) }} />;
        })}
      </g>
      {!reduced &&
        packets.map(([li, color], i) => (
          <circle key={`p${i}`} r="2.2" fill={color} opacity="0.9">
            <animateMotion dur={`${5 + i * 1.3}s`} begin={`${i * 0.9}s`} repeatCount="indefinite" path={route(li)} />
          </circle>
        ))}
      {nodes.map(([x, y], i) =>
        hot[i] ? (
          <g key={i}>
            <circle cx={x} cy={y} r="9" fill="none" stroke={hot[i]} strokeOpacity="0.4">
              {!reduced && (
                <>
                  <animate attributeName="r" values="4;16;4" dur="3.4s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
                  <animate attributeName="stroke-opacity" values="0.55;0;0.55" dur="3.4s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
                </>
              )}
            </circle>
            <circle cx={x} cy={y} r="3.2" fill={hot[i]} />
          </g>
        ) : (
          <rect key={i} x={x - 2} y={y - 2} width="4" height="4" fill={dot} />
        ),
      )}
    </svg>
  );
};

export default NetworkBackdrop;
