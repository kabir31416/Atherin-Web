import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Faint network map: hairline connections between data nodes, a few of which
 * pulse. Pure SVG, decorative. Traces draw in when an ancestor `.reveal`
 * becomes visible (or immediately with `animate={false}`).
 */
const nodes: [number, number][] = [
  [40, 60], [180, 30], [300, 110], [120, 180], [260, 230], [420, 60], [520, 170],
  [380, 280], [600, 70], [700, 210], [560, 320], [760, 330], [820, 110], [200, 320],
];
const links: [number, number][] = [
  [0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [2, 5], [5, 6], [4, 7], [6, 7], [5, 8],
  [8, 9], [6, 9], [7, 10], [9, 11], [10, 11], [8, 12], [9, 12], [3, 13], [13, 7],
];
const hot = new Set([2, 6, 9]);

const NetworkBackdrop = ({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) => {
  const line = tone === "light" ? "rgba(17,17,17,0.14)" : "rgba(255,255,255,0.12)";
  const dot = tone === "light" ? "#929292" : "#5C5C5C";
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 860 360" className={cn("pointer-events-none", className)} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <g className="trace" fill="none" stroke={line} strokeWidth="1">
        {links.map(([a, b], i) => {
          const [x1, y1] = nodes[a];
          const [x2, y2] = nodes[b];
          const len = Math.hypot(x2 - x1, y2 - y1);
          // Orthogonal "circuit" routing: horizontal then vertical
          return <path key={i} d={`M${x1} ${y1} H${x2} V${y2}`} style={{ ["--len" as string]: Math.ceil(len * 1.5) }} />;
        })}
      </g>
      {nodes.map(([x, y], i) =>
        hot.has(i) ? (
          <g key={i}>
            <circle cx={x} cy={y} r="9" fill="none" stroke="#E87532" strokeOpacity="0.35">
              {!reduced && (
                <>
                  <animate attributeName="r" values="4;14;4" dur="3.2s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
                  <animate attributeName="stroke-opacity" values="0.5;0;0.5" dur="3.2s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
                </>
              )}
            </circle>
            <circle cx={x} cy={y} r="3.2" fill="#E87532" />
          </g>
        ) : (
          <rect key={i} x={x - 2.5} y={y - 2.5} width="5" height="5" fill={dot} />
        ),
      )}
    </svg>
  );
};

export default NetworkBackdrop;
