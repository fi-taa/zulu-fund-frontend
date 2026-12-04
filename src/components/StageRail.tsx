import type { PipelineStage } from "@/lib/pipeline";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

export default function StageRail({ stages }: { stages: PipelineStage[] }) {
  return (
    <Card className="flex flex-wrap gap-1.5 p-3 sm:gap-1" aria-label="File progress">
      <ol className="flex w-full flex-wrap gap-1.5 sm:gap-1">
        {stages.map((s, i) => (
          <li key={s.id} className="flex min-w-0 flex-1 items-center gap-1">
            <span
              className={cn(
                "flex w-full items-center justify-center gap-1.5 rounded-zf px-2 py-2 text-center text-xs font-semibold sm:text-sm",
                s.done && "bg-zf-action text-zf-action-ink",
                !s.done && s.current && "bg-zf-action-soft text-zf-action-soft-ink ring-2 ring-zf-action",
                !s.done && !s.current && "bg-zf-raised text-zf-faint",
              )}
            >
              <span className="tabular-nums opacity-80">{i + 1}</span>
              <span className="truncate">{s.label}</span>
            </span>
            {i < stages.length - 1 && (
              <span className="hidden text-zf-border-strong sm:inline" aria-hidden="true">→</span>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}
