import type { Metadata } from "next";
import HiringReviewQueue from "../HiringReviewQueue";

export const metadata: Metadata = { title: "Employer approval" };

export default async function EmployerApprovalPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <HiringReviewQueue statusFilter={(await searchParams).status} />;
}
