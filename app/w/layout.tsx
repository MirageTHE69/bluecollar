import AppShell from "@/components/app/AppShell";
import { requireRole } from "@/lib/auth/dal";
import { getDictionary, getLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export default async function WorkerLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireRole("worker");
  const locale = await getLocale();
  const dict = getDictionary(locale);

  const supabase = await createClient();
  const { data: worker } = await supabase.from("workers").select("full_name").eq("id", profile.id).maybeSingle();

  return (
    <div className="seeker" lang={locale}>
      <AppShell
        home="/w"
        area={dict.common.workerArea}
        nav={[
          { href: "/w", label: dict.common.home, icon: "home" },
          { href: "/w/jobs", label: dict.common.jobs, icon: "jobs" },
          { href: "/w/applications", label: dict.common.applied, icon: "applied" },
        ]}
        user={{ name: worker?.full_name ?? profile.phone ?? "", detail: profile.phone }}
        logOutLabel={dict.common.logOut}
      >
        {children}
      </AppShell>
    </div>
  );
}
