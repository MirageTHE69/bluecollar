import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import { ROUTES } from "@/lib/landing-data";
import SeekerForm from "./SeekerForm";

export const metadata: Metadata = { title: "Find Work" };

export default function JobSeekerRegistrationPage() {
  return (
    <div className="seeker">
      <nav className="page-nav" style={{ maxWidth: 720 }}>
        <Link href={ROUTES.home} aria-label="BlueCollar home" className="logo-link">
          <Logo size={28} />
        </Link>
        <Link href={ROUTES.hire} className="page-nav-link">
          Hiring? Register here
        </Link>
      </nav>
      <main className="form-main" style={{ maxWidth: 720 }}>
        <div className="stack" style={{ gap: 12 }}>
          <div className="eyebrow">FIND WORK · TAKES 2 MINUTES</div>
          <h1 className="form-h1" style={{ fontSize: "clamp(34px,6vw,52px)" }}>
            Register and get seen by employers.
          </h1>
          <p className="body-lg">No CV needed. Tap what fits you.</p>
        </div>
        <SeekerForm />
      </main>
    </div>
  );
}
