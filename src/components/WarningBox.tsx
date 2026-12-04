import { createElement } from "react";

/** Advisory decision warnings — createElement for jest (jsx preserve). */
export default function WarningBox({ warnings }: { warnings: string[] }) {
  if (!warnings || warnings.length === 0) return null;
  return createElement(
    "section",
    {
      className: "rounded-zf-lg border border-zf-warn/30 bg-zf-warn-soft p-5 shadow-zf",
      role: "alert",
    },
    createElement("h2", { className: "text-base font-semibold text-zf-warn-ink" }, "Check before deciding"),
    createElement(
      "p",
      { className: "mt-1 text-sm text-zf-warn-ink/90" },
      "These checks flagged something on this file. They are advisory — they do not block a decision. " +
        "The officer still decides; if you approve despite a warning, explain why in the decision note.",
    ),
    createElement(
      "ul",
      { className: "mt-3 list-disc space-y-1 pl-5 text-sm text-zf-warn-ink" },
      warnings.map((w) => createElement("li", { key: w }, w)),
    ),
  );
}
