import AppShell from "@/components/app/AppShell";
import { requireRole } from "@/lib/auth/dal";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function WorkerLayout({ children }: { children: React.ReactNode }) {
  await requireRole("worker");
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return (
    <div className="seeker" lang={locale}>
      <AppShell
        home="/w"
        area=""
        nav={[
          { href: "/w", label: dict.common.home },
          { href: "/w/jobs", label: dict.common.jobs },
          { href: "/w/applications", label: dict.common.applied },
        ]}
        logOutLabel={dict.common.logOut}
      >
        {children}
      </AppShell>
    </div>
  );
}
