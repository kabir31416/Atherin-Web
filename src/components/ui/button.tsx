import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/btn relative isolate inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-[-0.01em] transition-[transform,background-color,color,box-shadow,border-color] duration-300 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flare-500 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /* Light primary on dark canvas */
        default: "bg-mist-100 text-night-900 hover:bg-white hover:shadow-[0_10px_30px_-12px_rgba(255,255,255,0.45)]",
        /* Signature aura gradient (dark text: ≥5:1 across every stop) */
        accent: "btn-aura text-night-900 shadow-aura",
        outline: "border border-white/15 bg-white/[0.03] text-mist-100 backdrop-blur-sm hover:border-white/35 hover:bg-white/[0.07]",
        secondary: "bg-night-600 text-mist-100 hover:bg-night-500",
        ghost: "text-mist-100 hover:bg-white/[0.06]",
        link: "rounded-none !px-0 text-mist-100 underline-offset-4 hover:underline",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        /* kept for API compatibility */
        inverse: "bg-mist-100 text-night-900 hover:bg-white",
        outlineInverse: "border border-white/15 text-mist-100 hover:border-white/35 hover:bg-white/[0.06]",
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
