import { cn } from "@/lib/cn";

export function Card({
  className,
  hover = false,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-zf-lg border border-zf-border bg-zf-surface p-5 shadow-zf",
        hover && "transition duration-150 ease-out hover:-translate-y-0.5 hover:border-zf-action/35 hover:shadow-zf-md",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-base font-semibold tracking-tight text-zf-ink", className)} {...props} />;
}

export function CardDesc({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1 text-sm text-zf-muted", className)} {...props} />;
}
