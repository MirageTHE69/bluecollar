import Link from "next/link";
import Logo from "@/components/Logo";
import { ROUTES } from "@/lib/landing-data";
import { COMPANY } from "@/lib/legal";

const COLUMNS = [
  {
    h: "Workers",
    links: [
      { l: "Register as a worker", href: ROUTES.findWork },
      { l: "Browse jobs", href: ROUTES.workerJobs },
      { l: "Industries", href: ROUTES.industries },
      { l: "Skill development", href: ROUTES.skills },
      { l: "Get verified", href: ROUTES.verification },
    ],
  },
  {
    h: "Employers",
    links: [
      { l: "Hire workers", href: ROUTES.hire },
      { l: "Workforce RFQ", href: ROUTES.rfq },
      { l: "Pricing", href: ROUTES.pricing },
      { l: "Employer log in", href: ROUTES.login },
    ],
  },
  {
    h: "Partners",
    links: [
      { l: "Franchise", href: ROUTES.franchise },
      { l: "Colleges & ITIs", href: ROUTES.institutions },
      { l: "Recruitment partners", href: `${ROUTES.rfq}#partners` },
      { l: "CSR partners", href: `${ROUTES.institutions}#partners` },
    ],
  },
  {
    h: "Company",
    links: [
      { l: "About Bluecoller", href: ROUTES.about },
      { l: "Trust & verification", href: ROUTES.verification },
      { l: "Contact", href: ROUTES.contact },
      { l: "Terms & Conditions", href: "/legal/terms" },
      { l: "Privacy Policy", href: "/legal/privacy" },
      { l: "Refund Policy", href: "/legal/refunds" },
      { l: "Grievance Redressal", href: "/legal/grievance" },
      { l: "Cookie Policy", href: "/legal/cookies" },
      { l: "Operational Policies", href: "/legal/policies" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap stack" style={{ gap: 48 }}>
        <div className="footer-grid">
          <div className="stack footer-brand" style={{ gap: 16 }}>
            <Logo size={30} color="#6F80F7" accent="#C3CAFF" textColor="#F5F3EE" />
            <div style={{ fontSize: 15, lineHeight: 1.55 }}>
              India&apos;s blue-collar workforce ecosystem.
              <br />
              Learn · Get Skilled · Get Verified · Get Hired.
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.7 }}>
              {COMPANY.address}
              <br />
              <a href={COMPANY.phoneHref}>{COMPANY.phone}</a> · <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              <br />
              Grievances: <a href={`mailto:${COMPANY.grievance}`}>{COMPANY.grievance}</a>
            </div>
          </div>
          {COLUMNS.map((c) => (
            <div key={c.h} className="footer-col">
              <span className="footer-h">{c.h}</span>
              {c.links.map((l) => (
                <Link key={l.l} href={l.href}>
                  {l.l}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="footer-base">
          © 2026 Bluecoller, operated by Cirrus Trade Global. Free for workers: we never charge a fee for registration, applications, interviews or placement.
        </div>
      </div>
    </footer>
  );
}
