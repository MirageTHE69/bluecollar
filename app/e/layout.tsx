import AppShell from "@/components/app/AppShell";
import { requireRole } from "@/lib/auth/dal";

export default async function EmployerLayout({ children }: { children: React.ReactNode }) {
  await requireRole("employer");
  return (
    <AppShell home="/e" area="EMPLOYER" nav={[{ href: "/e", label: "Dashboard" }]}>
      {children}
    </AppShell>
  );
}
