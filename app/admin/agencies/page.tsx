import type { Metadata } from "next";
import HiringReviewQueue from "../HiringReviewQueue";

export const metadata: Metadata = { title: "Agency approval" };

export default async function AgencyApprovalPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <HiringReviewQueue agency statusFilter={(await searchParams).status} />;
}
