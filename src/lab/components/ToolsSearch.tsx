import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

interface Props {
  value: string;
  onChange: (v: string) => void;
  resultCount: number;
}

/** Directory search; "/" focuses it from anywhere on the page. */
const ToolsSearch = ({ value, onChange, resultCount }: Props) => {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/input|textarea|select/i.test(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-mist-400" aria-hidden="true" />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, 100))}
        onKeyDown={(e) => e.key === "Escape" && onChange("")}
        placeholder="Search tools: jwt, dns, qr…"
        aria-label="Search tools"
        aria-describedby="tools-search-count"
        autoComplete="off"
        spellCheck={false}
        className="h-14 w-full rounded-2xl border border-white/10 bg-night-800/80 pl-12 pr-24 text-[15px] text-mist-100 shadow-soft backdrop-blur placeholder:text-mist-400 transition-colors focus:border-flare-500/50 focus:outline-none focus:ring-2 focus:ring-flare-500/25"
      />
      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
        {value ? (
          <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="grid h-8 w-8 place-items-center rounded-lg text-mist-400 hover:bg-white/[0.06] hover:text-mist-100">
            <X className="h-4 w-4" />
          </button>
        ) : (
          <kbd className="hidden rounded-md border border-white/10 bg-night-900 px-2 py-0.5 font-mono text-[11px] text-mist-400 sm:inline">/</kbd>
        )}
      </div>
      <p id="tools-search-count" className="sr-only" aria-live="polite">
        {resultCount} tools
      </p>
    </div>
  );
};

export default ToolsSearch;
