import { Badge } from "@/components/ui/badge";

type BadgeTone = "neutral" | "action" | "ok" | "warn" | "danger" | "info";

const TONE_MAP: Record<"good" | "warn" | "bad" | "neutral", BadgeTone> = {
  good: "ok",
  warn: "warn",
  bad: "danger",
  neutral: "neutral",
};

const STATUS_TONE: Record<string, BadgeTone> = {
  New: "info",
  "Missing docs": "warn",
  "Ready to decide": "action",
  Decided: "neutral",
  Approved: "ok",
  Declined: "danger",
  "Request more info": "warn",
  Done: "ok",
  "In progress": "warn",
  "Not started": "neutral",
  Paid: "ok",
  Missed: "danger",
  Due: "warn",
  Upcoming: "neutral",
  Green: "ok",
  Amber: "warn",
  Red: "danger",
  High: "ok",
  Medium: "warn",
  Low: "danger",
};

/** Pass `tone` when the same word means the opposite elsewhere
 *  (alert High = bad, appraisal confidence High = good). */
export default function StatusBadge({
  status,
  tone,
}: {
  status: string;
  tone?: "good" | "warn" | "bad" | "neutral";
}) {
  const mapped = tone ? TONE_MAP[tone] : (STATUS_TONE[status] ?? "neutral");
  return <Badge tone={mapped}>{status}</Badge>;
}
