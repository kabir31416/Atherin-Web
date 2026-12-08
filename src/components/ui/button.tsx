import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-[-0.01em] transition-[transform,background-color,color,box-shadow,border-color] duration-300 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /* Charcoal primary */
        default: "bg-ink-900 text-white shadow-[0_8px_24px_-12px_rgba(11,11,13,0.6)] hover:bg-ink-700 hover:-translate-y-0.5",
        /* Deep-orange conversion button */
        accent: "bg-ember-700 text-white shadow-ember hover:bg-ember-800 hover:-translate-y-0.5",
        outline: "border border-ink-900/15 bg-white/60 text-ink-900 hover:border-ink-900/40 hover:bg-white",
        secondary: "bg-paper-200 text-ink-900 hover:bg-silver-100",
        ghost: "text-ink-900 hover:bg-black/[0.05]",
        link: "rounded-none !px-0 text-ink-900 underline-offset-4 hover:underline",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        /* For dark sections */
        inverse: "bg-white text-ink-900 hover:bg-paper-100 hover:-translate-y-0.5",
        outlineInverse: "border border-white/20 text-white hover:border-white/50 hover:bg-white/[0.06]",
      },
      size: {
        default: "h-11 px-5 text-sm",
        sm: "h-9 px-4 text-[13px]",
        lg: "h-12 px-6 text-[15px]",
        xl: "h-14 px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
