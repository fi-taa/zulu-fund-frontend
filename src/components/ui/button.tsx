import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-zf text-sm font-semibold transition duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring focus-visible:ring-offset-2 focus-visible:ring-offset-zf-bg disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-zf-action text-zf-action-ink shadow-zf hover:bg-zf-action-hover active:bg-zf-action-hover",
        secondary: "border border-zf-border-strong bg-zf-surface text-zf-ink shadow-zf hover:bg-zf-raised",
        outline: "border border-zf-border-strong bg-transparent text-zf-ink hover:bg-zf-action-soft hover:text-zf-action-soft-ink",
        ghost: "text-zf-action hover:bg-zf-action-soft",
        danger: "border border-zf-danger/35 bg-zf-surface text-zf-danger-ink hover:bg-zf-danger-soft",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-9 px-4",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { buttonVariants };
