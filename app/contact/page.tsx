import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import { ROUTES } from "@/lib/landing-data";
import { COMPANY } from "@/lib/legal";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: "Contact" };

const DETAILS = [
  { k: "PHONE / WHATSAPP", v: <a href={COMPANY.phoneHref} style={{ color: "inherit" }}>{COMPANY.phone}</a>, big: true },
  { k: "EMAIL", v: <a href={`mailto:${COMPANY.email}`} style={{ color: "inherit" }}>{COMPANY.email}</a>, big: true },
  { k: "GRIEVANCE OFFICER", v: <a href={`mailto:${COMPANY.grievance}`} style={{ color: "inherit" }}>{COMPANY.grievance}</a> },
  { k: "OFFICE", v: <>337, 3rd Floor, Infinity Arcade<br />Pratap Nagar, Vadodara, Gujarat – 390 004</> },
];

export default function ContactPage() {
  return (
    <div className="contact">
      <nav className="page-nav" style={{ maxWidth: 1240, padding: "14px var(--pad-x)" }}>
        <Link href={ROUTES.home} aria-label="Bluecoller home" className="logo-link">
          <Logo size={30} />
        </Link>
        <Link href={ROUTES.home} className="page-nav-link" style={{ color: "var(--ink)" }}>
          ← Back to home
        </Link>
      </nav>
      <main
        className="wrap"
        style={{
          padding: "clamp(40px,6vw,80px) var(--pad-x) 96px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,440px),1fr))",
          gap: 56,
          alignItems: "start",
        }}
      >
        <div className="stack" style={{ gap: 32 }}>
          <div className="stack" style={{ gap: 16 }}>
            <div className="eyebrow">CONTACT</div>
            <h1 className="form-h1" style={{ fontSize: "clamp(40px,5vw,64px)", lineHeight: 1, letterSpacing: "-.045em" }}>
              Real people, real answers. Not a ticket queue.
            </h1>
            <p className="body-lg" style={{ maxWidth: 520 }}>
              Messages go to our team in Vadodara. We reply by phone or email within one working day.
            </p>
          </div>
          <ContactForm />
        </div>

        <aside className="contact-aside">
          <div className="contact-glow" />
          <div className="grid-overlay" />
          <div className="stack" style={{ position: "relative", gap: 24 }}>
            {DETAILS.map((d) => (
              <div key={d.k} className="stack" style={{ gap: 6 }}>
                <span className="contact-k">{d.k}</span>
                <span className={d.big ? "contact-v" : undefined} style={d.big ? undefined : { fontSize: 17, lineHeight: 1.55 }}>
                  {d.v}
                </span>
              </div>
            ))}
          </div>
          <svg viewBox="0 0 64 64" aria-hidden="true" style={{ position: "relative", width: 120, alignSelf: "flex-end", opacity: 0.9 }}>
            <polygon points="8,33 16,25 29,38 29,53" fill="#6F80F7" />
            <polygon points="33,38 50,13 58,20 33,53" fill="#C3CAFF" />
          </svg>
        </aside>
      </main>
    </div>
  );
}
