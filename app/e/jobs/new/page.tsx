import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/dal";
import { getRoleOptions } from "@/lib/data/taxonomy";
import { createClient } from "@/lib/supabase/server";
import JobForm from "./JobForm";

export const metadata: Metadata = { title: "Post a job" };

export default async function NewJobPage() {
  const profile = await requireRole("employer");
  const supabase = await createClient();
  const { data: employer } = await supabase.from("employers").select("status").eq("id", profile.id).maybeSingle();
  const { launch, sectors } = await getRoleOptions();

  return (
    <div className="stack" style={{ gap: 28, maxWidth: 720 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">POST A JOB</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          Who do you need?
        </h1>
      </div>
      {employer?.status === "approved" ? (
        <JobForm launchRoles={launch} sectors={sectors} />
      ) : (
        <section className="panel status-pending" role="status">
          <div className="success-title">Your account is being reviewed.</div>
          <div className="success-body">
            You can post jobs as soon as our team approves your company. <Link href="/e">Back to dashboard</Link>
          </div>
        </section>
      )}
    </div>
  );
}
