import { Card } from "@/components/ui/card";

export default function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <Card className="border-dashed border-zf-border-strong bg-zf-raised/60 p-10 text-center shadow-none">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-zf-action-soft text-zf-action" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5h16v11h-5l-2 3h-2l-2-3H4z" />
          <path d="M8 9.5h8M8 12.5h5" />
        </svg>
      </span>
      <p className="mt-3 font-semibold text-zf-ink">{title}</p>
      {body && <p className="mx-auto mt-1 max-w-md text-sm text-zf-muted">{body}</p>}
    </Card>
  );
}
