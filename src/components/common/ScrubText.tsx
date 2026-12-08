import { useCallback, useRef, type ElementType } from "react";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { cn } from "@/lib/utils";

interface ScrubTextProps {
  text: string;
  /** Words (case-insensitive, punctuation ignored) to light up in the accent colour */
  accent?: string[];
  as?: ElementType;
  className?: string;
  id?: string;
}

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Scroll-scrubbed statement: words light up one by one as the block moves
 * through the viewport. The full sentence is always in the DOM (readable by
 * assistive tech and search); under reduced motion every word is lit.
 */
const ScrubText = ({ text, accent = [], as: Tag = "p", className, id }: ScrubTextProps) => {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(" ");
  const accentSet = new Set(accent.map(norm));
  const lastCount = useRef(-1);

  const onProgress = useCallback((p: number) => {
    const el = ref.current;
    if (!el) return;
    const spans = el.querySelectorAll<HTMLSpanElement>(".scrub-word");
    const count = Math.round(p * spans.length);
    if (count === lastCount.current) return;
    lastCount.current = count;
    spans.forEach((s, i) => s.classList.toggle("is-on", i < count));
  }, []);

  useScrollProgress(ref, { start: 0.9, end: 0.55, onProgress });

  return (
    <Tag ref={ref} id={id} className={cn(className)}>
      {words.map((w, i) => (
        <span key={i} className={cn("scrub-word", accentSet.has(norm(w)) && "is-accent")}>
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
};

export default ScrubText;
