import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType, type LazyExoticComponent } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { usePageMeta } from "@/hooks/use-page-meta";
import { toolBySlug, type ToolMeta } from "@/lab/registry";
import ToolWorkspace from "@/lab/components/ToolWorkspace";
import ToolsSidebar from "@/lab/components/ToolsSidebar";
import { useRecentTools } from "@/lab/hooks/use-lab-prefs";
import { ToolErrorBoundary } from "@/lab/components/ToolErrorBoundary";

const cache = new Map<string, LazyExoticComponent<ComponentType>>();
const componentFor = (t: ToolMeta) => {
  if (!cache.has(t.slug)) cache.set(t.slug, lazy(t.load));
  return cache.get(t.slug)!;
};

const ToolLoading = () => (
  <div className="flex min-h-[320px] items-center justify-center gap-2 rounded-2xl border border-white/[0.06] bg-night-800/50 text-[13px] text-mist-300" aria-busy="true">
    <Loader2 className="h-4 w-4 animate-spin text-flare-400" aria-hidden="true" /> Loading tool…
  </div>
);

const UnknownTool = () => {
  usePageMeta({ title: "Tool not found", description: "This Developer Lab tool doesn't exist.", path: "/tools", noindex: true });
  return (
    <div className="container-site pb-28 pt-36 text-center">
      <p className="eyebrow justify-center">404 · Developer Lab</p>
      <h1 className="mt-4 font-display text-3xl font-semibold text-mist-100">That tool doesn't exist.</h1>
      <Link to="/tools" className="mt-6 inline-block text-flare-300 underline-offset-4 hover:underline">
        Browse all tools
      </Link>
    </div>
  );
};

const ToolView = ({ tool }: { tool: ToolMeta }) => {
  usePageMeta({ title: `${tool.name} — Developer Lab`, description: tool.description, path: `/tools/${tool.slug}` });
  const { record } = useRecentTools();
  const [resetKey, setResetKey] = useState(0);
  useEffect(() => {
    record(tool.slug);
  }, [tool.slug, record]);
  const Tool = useMemo(() => componentFor(tool), [tool]);
  return (
    <div className="container-site grid gap-8 pb-28 pt-28 sm:pt-32 lg:grid-cols-[240px_minmax(0,1fr)]">
      <ToolsSidebar current={tool.slug} />
      <ToolWorkspace tool={tool} onReset={() => setResetKey((k) => k + 1)}>
        <ToolErrorBoundary key={`${tool.slug}-${resetKey}`}>
          <Suspense fallback={<ToolLoading />}>
            <Tool />
          </Suspense>
        </ToolErrorBoundary>
      </ToolWorkspace>
    </div>
  );
};

const ToolPage = () => {
  const { slug = "" } = useParams();
  const tool = toolBySlug(slug);
  if (!tool) return <UnknownTool />;
  return <ToolView key={tool.slug} tool={tool} />;
};

export default ToolPage;
