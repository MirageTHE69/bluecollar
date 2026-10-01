import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import LanguageToggle from "@/components/LanguageToggle";
import Logo from "@/components/Logo";
import { getProfile } from "@/lib/auth/dal";
import { ROLE_HOME } from "@/lib/auth/roles";
import { getRoleOptions } from "@/lib/data/taxonomy";
import { getDictionary, getLocale } from "@/lib/i18n";
import { ROUTES } from "@/lib/landing-data";
import SeekerForm from "./SeekerForm";

export const metadata: Metadata = { title: "Find Work" };

export default async function JobSeekerRegistrationPage() {
  const profile = await getProfile();
  if (profile) redirect(ROLE_HOME[profile.role]);

  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { launch, sectors } = await getRoleOptions();
  const t = dict.signup;

  return (
    <div className="seeker" lang={locale}>
      <nav className="page-nav" style={{ maxWidth: 720 }}>
        <Link href={ROUTES.home} aria-label="BlueCollar home" className="logo-link">
          <Logo size={28} />
        </Link>
        <Link href={ROUTES.hire} className="page-nav-link">
          {t.hiringLink}
        </Link>
      </nav>
      <main className="form-main" style={{ maxWidth: 720 }}>
        <LanguageToggle current={locale} />
        <div className="stack" style={{ gap: 12 }}>
          <div className="eyebrow">{t.eyebrow}</div>
          <h1 className="form-h1" style={{ fontSize: "clamp(34px,6vw,52px)" }}>
            {t.title}
          </h1>
          <p className="body-lg">{t.lede}</p>
          <p style={{ margin: 0, fontSize: 15 }}>
            {t.haveAccount} <Link href="/login">{dict.common.logIn}</Link>
          </p>
        </div>
        <SeekerForm dict={dict} launchRoles={launch} sectors={sectors} />
      </main>
    </div>
  );
}
