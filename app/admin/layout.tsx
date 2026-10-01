import AppShell from "@/components/app/AppShell";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("admin");
  const supabase = await createClient();

  const pending = async (table: string) =>
    (await supabase.from(table).select("*", { count: "exact", head: true }).eq("status", "pending")).count ?? 0;
  const [{ data }, workers, employers, payments] = await Promise.all([
    supabase.auth.getClaims(),
    pending("workers"),
    pending("employers"),
    pending("payment_claims"),
  ]);

  return (
    <AppShell
      home="/admin"
      area="Admin"
      nav={[
        { href: "/admin", label: "Overview", icon: "dashboard" },
        { href: "/admin/verification", label: "Workers", icon: "workers", badge: workers },
        { href: "/admin/employers", label: "Employers", icon: "employers", badge: employers },
        { href: "/admin/payments", label: "Payments", icon: "payments", badge: payments },
        { href: "/admin/messages", label: "Messages", icon: "messages" },
        { href: "/admin/settings", label: "Settings", icon: "settings" },
      ]}
      user={{ name: "Admin", detail: (data?.claims?.email as string | undefined) ?? null }}
    >
      {children}
    </AppShell>
  );
}
