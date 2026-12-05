import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  // whitespace-nowrap + shrink-0: a status pill never wraps to two lines inside narrow board cards.
  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
  {
    variants: {
      tone: {
        neutral: "bg-zf-raised text-zf-muted ring-zf-border",
        action: "bg-zf-action-soft text-zf-action-soft-ink ring-zf-action/20",
        ok: "bg-zf-ok-soft text-zf-ok-ink ring-zf-ok/20",
        warn: "bg-zf-warn-soft text-zf-warn-ink ring-zf-warn/20",
        danger: "bg-zf-danger-soft text-zf-danger-ink ring-zf-danger/20",
        info: "bg-[#eef4fb] text-[#1e3a5f] ring-[#94b6d8]/40 [html[data-theme=dark]_&]:bg-[#13263a] [html[data-theme=dark]_&]:text-[#bcd7f2] [html[data-theme=dark]_&]:ring-[#3d6185]/50",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export function Badge({
  className,
  tone,
  dot = true,
  children,
}: React.PropsWithChildren<VariantProps<typeof badgeVariants> & { className?: string; dot?: boolean }>) {
  return (
    <span className={cn(badgeVariants({ tone }), className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />}
      {children}
    </span>
  );
}

export { badgeVariants };
