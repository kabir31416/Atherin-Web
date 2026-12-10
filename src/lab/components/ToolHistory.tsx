import { Link } from "react-router-dom";
import { History } from "lucide-react";
import { useRecentTools } from "../hooks/use-lab-prefs";
import { toolBySlug } from "../registry";
import { relative } from "../lib/timestamp";

/** Recently opened tools. Stores tool slugs + timestamps only — never inputs. */
const ToolHistory = ({ exclude }: { exclude?: string }) => {
  const { recent, clear } = useRecentTools();
  const list = recent.filter((r) => r.slug !== exclude);
  if (!list.length) return null;
  return (
    <section aria-labelledby="lab-recent">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="lab-recent" className="lab-panel-title">
          <History className="h-3.5 w-3.5" aria-hidden="true" /> Recently used
        </h2>
        <button type="button" onClick={clear} className="lab-btn-ghost h-7 text-[12px]">
          Clear
        </button>
      </div>
      <ul className="flex flex-wrap gap-2">
        {list.map((r) => {
          const t = toolBySlug(r.slug)!;
          return (
            <li key={r.slug}>
              <Link to={`/tools/${t.slug}`} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-night-800/70 px-3 py-1.5 text-[13px] text-mist-200 transition-colors hover:border-white/25 hover:text-mist-100">
                {t.name}
                <span className="font-mono text-[10.5px] text-mist-400">{relative(r.at)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default ToolHistory;
