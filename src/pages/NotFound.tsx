import { ArrowLeft } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { usePageMeta } from "@/hooks/use-page-meta";

const NotFound = () => {
  const { pathname } = useLocation();
  usePageMeta({ title: "Page not found", description: "The page you're looking for doesn't exist.", path: pathname, noindex: true });

  return (
    <section className="relative isolate flex min-h-[85svh] items-center overflow-hidden pt-[var(--header-h)]">
      <div className="bg-grid mask-fade-y absolute inset-0 -z-10" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 -z-10 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10" aria-hidden="true">
        <span className="absolute right-[14%] top-[14%] h-3 w-3 rounded-full bg-flare-500" />
      </div>
      <div className="container-site text-center">
        <p className="eyebrow justify-center">
          <span className="eyebrow-dot" aria-hidden="true" />
          Error 404 · Lost in orbit
        </p>
        <h1 className="mx-auto mt-6 max-w-2xl text-display-xl text-mist-100">This page drifted out of range.</h1>
        <p className="mx-auto mt-5 max-w-md text-muted-foreground">
          The page <code className="rounded bg-night-700 px-1.5 py-0.5 font-mono text-sm">{pathname}</code> doesn't exist or has moved.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link to="/">
              <ArrowLeft aria-hidden="true" /> Back to home
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default NotFound;
