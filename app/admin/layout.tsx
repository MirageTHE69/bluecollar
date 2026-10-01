import AppShell from "@/components/app/AppShell";
import { requireRole } from "@/lib/auth/dal";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("admin");
  return (
    <AppShell
      home="/admin"
      area="ADMIN"
      nav={[
        { href: "/admin/verification", label: "Verification" },
        { href: "/admin/employers", label: "Employers" },
        { href: "/admin/payments", label: "Payments" },
        { href: "/admin/hires", label: "Hires" },
        { href: "/admin/disputes", label: "Disputes" },
        { href: "/admin/pricing", label: "Pricing" },
      ]}
    >
      {children}
    </AppShell>
  );
}
