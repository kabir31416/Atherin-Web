import { Plus } from "lucide-react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import type { FAQ } from "@/data/faqs";

/** Accessible FAQ accordion (Radix) styled as editorial rows. */
const FAQList = ({ items }: { items: FAQ[] }) => (
  <AccordionPrimitive.Root type="single" collapsible className="border-t border-ink-900/10">
    {items.map((faq, i) => (
      <AccordionPrimitive.Item key={faq.question} value={`faq-${i}`} className="border-b border-ink-900/10">
        <AccordionPrimitive.Header>
          <AccordionPrimitive.Trigger className="group flex w-full items-center gap-6 py-6 text-left sm:py-7">
            <span className="hidden font-mono text-xs text-silver-500 sm:block">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1 font-display text-lg font-medium tracking-tight text-ink-900 sm:text-xl">
              {faq.question}
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink-900/15 transition-all duration-300 group-hover:border-ink-900 group-data-[state=open]:rotate-45 group-data-[state=open]:border-ember-600 group-data-[state=open]:bg-ember-700 group-data-[state=open]:text-white">
              <Plus className="h-4 w-4" aria-hidden="true" />
            </span>
          </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
        <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
          <p className="max-w-3xl pb-7 text-[15px] leading-relaxed text-muted-foreground sm:pl-12 sm:text-base">{faq.answer}</p>
        </AccordionPrimitive.Content>
      </AccordionPrimitive.Item>
    ))}
  </AccordionPrimitive.Root>
);

export default FAQList;
