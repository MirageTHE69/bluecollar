import AppShell from "@/components/app/AppShell";
import { requireRole } from "@/lib/auth/dal";

export default async function WorkerLayout({ children }: { children: React.ReactNode }) {
  await requireRole("worker");
  return (
    <AppShell
      home="/w"
      area="WORKER"
      nav={[
        { href: "/w/jobs", label: "Jobs" },
        { href: "/w/applications", label: "Applied" },
        { href: "/w/work", label: "My work" },
        { href: "/w/profile", label: "Profile" },
      ]}
    >
      {children}
    </AppShell>
  );
}
