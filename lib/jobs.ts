import { formatInr } from "@/lib/pricing";

export type JobStatus = "open" | "paused" | "filled" | "closed";
export type Urgency = "immediate" | "this_week" | "flexible";

export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  open: "Open",
  paused: "Paused",
  filled: "Filled",
  closed: "Closed",
};
export const JOB_STATUS_TONE = { open: "good", paused: "amber", filled: "muted", closed: "muted" } as const;

export const URGENCY_LABEL: Record<Urgency, string> = {
  immediate: "Immediate",
  this_week: "This week",
  flexible: "Flexible",
};

/** "₹18,000–₹22,000", "₹18,000", or null when no wage was given. Wages are whole rupees. */
export function wageRange(min: number | null, max: number | null): string | null {
  if (min === null && max === null) return null;
  const lo = min ?? max!;
  const hi = max ?? min!;
  return lo === hi ? formatInr(lo * 100) : `${formatInr(lo * 100)}–${formatInr(hi * 100)}`;
}

export const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
