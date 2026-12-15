import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import { ROUTES } from "@/lib/landing-data";
import EmployerForm from "../hire-workers/EmployerForm";

export const metadata: Metadata = { title: "Register a staffing agency" };

export default function AgencyRegistrationPage() {
  return (
    <>
      <nav className="page-nav agency-nav">
        <Link href={ROUTES.home} aria-label="Bluecoller home" className="logo-link">
          <Logo size={28} />
        </Link>
        <Link href={ROUTES.login} className="page-nav-link">Log in</Link>
      </nav>
      <main className="agency-registration">
        <header className="agency-registration-intro">
          <h1 className="form-h1">Register your staffing agency</h1>
          <p>Hire verified workers for client assignments. Once we approve your agency, you can post jobs and review applications from your dashboard.</p>
          <Link href={ROUTES.hire}>Hiring for your own company?</Link>
        </header>
        <EmployerForm agency />
      </main>
    </>
  );
}
