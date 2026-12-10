import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Cpu, Server, Shuffle } from "lucide-react";
import { usePageMeta } from "@/hooks/use-page-meta";
import { categories, searchTools, tools, type CategoryId } from "@/lab/registry";
import ToolsSearch from "@/lab/components/ToolsSearch";
import ToolsCategoryFilter from "@/lab/components/ToolsCategoryFilter";
import ToolCard from "@/lab/components/ToolCard";
import FavoriteTools from "@/lab/components/FavoriteTools";
import ToolHistory from "@/lab/components/ToolHistory";
import { categoryIcon } from "@/lab/components/category-icons";
import { useFavorites } from "@/lab/hooks/use-lab-prefs";

const isCategory = (v: string | null): v is CategoryId => !!v && categories.some((c) => c.id === v);

const Tools = () => {
  usePageMeta({
    title: "Atherin Developer Lab — Developer & Security Tools",
    description:
      "A collection of powerful utilities designed to simplify development workflows, troubleshoot technical issues, and improve digital security.",
    path: "/tools",
  });
  const [params, setParams] = useSearchParams();
  const category = isCategory(params.get("category")) ? (params.get("category") as CategoryId) : "all";
  const [query, setQuery] = useState("");
  const { isFavorite, toggle } = useFavorites();

  const setCategory = (c: CategoryId | "all") => {
    const next = new URLSearchParams(params);
    if (c === "all") next.delete("category");
    else next.set("category", c);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const results = useMemo(() => {
    const base = category === "all" ? tools : tools.filter((t) => t.category === category);
    return searchTools(query, base);
  }, [category, query]);

  const counts = {
    browser: tools.filter((t) => t.processing === "browser").length,
    hybrid: tools.filter((t) => t.processing === "hybrid").length,
    server: tools.filter((t) => t.processing === "server").length,
  };
  const grouped = !query && category === "all";

  return (
    <>
      <section className="relative pb-10 pt-32 sm:pt-40">
        <div className="container-site">
          <span className="enter eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Atherin Developer Lab
          </span>
          <h1 className="mt-6 max-w-4xl text-display-xl font-semibold text-mist-100">
            <span className="line-mask">
              <span style={{ ["--d" as string]: "80ms" }}>
                Your Digital <span className="text-gradient-warm">Workspace.</span>
              </span>
            </span>
          </h1>
          <p className="enter mt-6 max-w-2xl text-lg leading-relaxed text-mist-300" style={{ ["--d" as string]: "220ms" }}>
            A collection of powerful utilities designed to simplify development workflows, troubleshoot technical issues, and improve
            digital security.
          </p>
          <ul className="enter mt-7 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[12px] text-mist-300" style={{ ["--d" as string]: "320ms" }} aria-label="Processing summary">
            <li className="inline-flex items-center gap-2">
              <Cpu className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" /> {counts.browser} run fully in your browser
            </li>
            <li className="inline-flex items-center gap-2">
              <Shuffle className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" /> {counts.hybrid} local, with optional URL fetch
            </li>
            <li className="inline-flex items-center gap-2">
              <Server className="h-3.5 w-3.5 text-flare-300" aria-hidden="true" /> {counts.server} need server-side network checks
            </li>
          </ul>
          <div className="enter mt-10 max-w-3xl" style={{ ["--d" as string]: "380ms" }}>
            <ToolsSearch value={query} onChange={setQuery} resultCount={results.length} />
          </div>
          <div className="mt-5">
            <ToolsCategoryFilter value={category} onChange={setCategory} />
          </div>
        </div>
      </section>

      <div className="container-site space-y-12 pb-28">
        {grouped && (
          <>
            <FavoriteTools />
            <ToolHistory />
          </>
        )}

        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center">
            <p className="text-mist-200">No tools match “{query}”.</p>
            <button type="button" onClick={() => setQuery("")} className="mt-3 text-[13px] text-flare-300 underline-offset-4 hover:underline">
              Clear search
            </button>
          </div>
        ) : grouped ? (
          categories.map((c, i) => {
            const Icon = categoryIcon[c.id];
            const list = results.filter((t) => t.category === c.id);
            return (
              <section key={c.id} aria-labelledby={`cat-${c.id}`} className="scroll-mt-28">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.06] pb-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-mist-400">{String(i + 1).padStart(2, "0")}</span>
                    <Icon className="h-4 w-4 text-flare-400" aria-hidden="true" />
                    <h2 id={`cat-${c.id}`} className="font-display text-xl font-semibold tracking-[-0.02em] text-mist-100">
                      {c.name}
                    </h2>
                  </div>
                  <p className="text-[13.5px] text-mist-400">{c.blurb}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {list.map((t) => (
                    <ToolCard key={t.slug} tool={t} favorite={isFavorite(t.slug)} onToggleFavorite={toggle} />
                  ))}
                </div>
              </section>
            );
          })
        ) : (
          <section aria-label="Search results">
            <p className="mb-4 font-mono text-[12px] text-mist-400">
              {results.length} {results.length === 1 ? "tool" : "tools"}
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((t) => (
                <ToolCard key={t.slug} tool={t} favorite={isFavorite(t.slug)} onToggleFavorite={toggle} />
              ))}
            </div>
          </section>
        )}

        <p className="max-w-3xl text-[12.5px] leading-relaxed text-mist-400">
          Server-side diagnostics (DNS, TLS, headers, redirects and similar) are intended for systems you own or are authorised to test.
          They refuse private, internal and reserved network addresses, are rate-limited, and never store what you submit.
        </p>
      </div>
    </>
  );
};

export default Tools;
