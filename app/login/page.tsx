import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import LanguageToggle from "@/components/LanguageToggle";
import Logo from "@/components/Logo";
import { getProfile } from "@/lib/auth/dal";
import { ROLE_HOME } from "@/lib/auth/roles";
import { getDictionary, getLocale } from "@/lib/i18n";
import { ROUTES } from "@/lib/landing-data";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  const profile = await getProfile();
  if (profile) redirect(ROLE_HOME[profile.role]);

  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <div className="seeker" lang={locale}>
      <nav className="page-nav" style={{ maxWidth: 520 }}>
        <Link href={ROUTES.home} aria-label="BlueCollar home" className="logo-link">
          <Logo size={28} />
        </Link>
      </nav>
      <main className="form-main" style={{ maxWidth: 520 }}>
        <LanguageToggle current={locale} />
        <h1 className="form-h1" style={{ fontSize: "clamp(34px,6vw,48px)" }}>
          {dict.common.logIn}
        </h1>
        <LoginForm dict={dict} />
        <p className="fine-print" style={{ fontSize: 15 }}>
          <Link href={ROUTES.findWork}>{dict.signup.submit}</Link> · <Link href={ROUTES.hire}>{dict.signup.hiringLink}</Link>
        </p>
      </main>
    </div>
  );
}
