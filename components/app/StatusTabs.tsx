import Link from "next/link";

export const REVIEW_STATUSES = ["pending", "approved", "rejected"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const asReviewStatus = (v: string | string[] | undefined): ReviewStatus =>
  REVIEW_STATUSES.includes(v as ReviewStatus) ? (v as ReviewStatus) : "pending";

const LABELS: Record<ReviewStatus, string> = { pending: "Waiting", approved: "Approved", rejected: "Rejected" };

/** Filter tabs for an admin review queue. */
export default function StatusTabs({ base, current }: { base: string; current: ReviewStatus }) {
  return (
    <nav className="tabs" aria-label="Filter by status">
      {REVIEW_STATUSES.map((s) => (
        <Link
          key={s}
          href={s === "pending" ? base : `${base}?status=${s}`}
          aria-current={s === current ? "page" : undefined}
          className={`tab${s === current ? " is-on" : ""}`}
        >
          {LABELS[s]}
        </Link>
      ))}
    </nav>
  );
}
