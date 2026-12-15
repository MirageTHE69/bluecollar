import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import { ROUTES } from "@/lib/landing-data";
import EmployerForm from "./EmployerForm";

export const metadata: Metadata = { title: "Hire Workers" };

export default async function EmployerRegistrationPage() {
  return (
    <>
      <nav className="page-nav" style={{ maxWidth: 820 }}>
        <Link href={ROUTES.home} aria-label="Bluecoller home" className="logo-link">
          <Logo size={28} />
        </Link>
        <Link href={ROUTES.findWork} className="page-nav-link">
          Looking for work?
        </Link>
      </nav>
      <main className="form-main" style={{ maxWidth: 820 }}>
        <div className="stack" style={{ gap: 12 }}>
          <div className="eyebrow">HIRE WORKERS</div>
          <h1 className="form-h1" style={{ fontSize: "clamp(34px,6vw,56px)" }}>
            Tell us who you need. See verified candidates first.
          </h1>
          <p className="body-lg">Posting a requirement is free. You pay only when you confirm a hire.</p>
          <p style={{ margin: 0, fontSize: 15 }}>
            Already registered? <Link href="/login">Log in</Link>
          </p>
          <p style={{ margin: 0, fontSize: 15 }}>
            Hiring for clients? <Link href={ROUTES.registerAgency}>Register a staffing agency</Link>.
          </p>
        </div>
        <EmployerForm />
      </main>
    </>
  );
}
