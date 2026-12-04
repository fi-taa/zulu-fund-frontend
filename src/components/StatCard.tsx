import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

export default function StatCard({
  title, value, note, href,
}: { title: string; value: string | number; note?: string; href?: string }) {
  const inner = (
    <>
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zf-muted">{title}</p>
      <p className="zf-num mt-2 text-3xl font-semibold tracking-tight text-zf-ink">{value}</p>
      {note && <p className="mt-1 text-sm text-zf-faint">{note}</p>}
    </>
  );
  if (href) {
    return (
      <Link href={href} className="block">
        <Card hover className="h-full">{inner}</Card>
      </Link>
    );
  }
  return <Card className={cn("h-full")}>{inner}</Card>;
}
