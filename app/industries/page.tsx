import type { Metadata } from "next";
import Link from "next/link";
import MarketingPage, { Icon, PageHero, delay } from "@/components/landing/MarketingPage";
import { PHOTOS } from "@/lib/photos";
import { INDUSTRIES } from "@/lib/industries";
import { CURRENT_COVERAGE, ROUTES } from "@/lib/landing-data";

export const metadata: Metadata = {
  title: "Industries",
  description: "Blue-collar jobs and training across 18 industries, from logistics and manufacturing to renewable energy and telecom.",
};

export default function IndustriesPage() {
  return (
    <MarketingPage>
      <PageHero
        image={PHOTOS.mechanic}
        eyebrow="INDUSTRIES & OCCUPATIONS"
        title="Opportunities across"
        accent="industries and occupations."
        lede={<p>18 industries, with the roles employers hire for most. {CURRENT_COVERAGE}</p>}
      >
        <Link href={ROUTES.findWork} className="btn btn-lg btn-primary">
          Register as a worker<span aria-hidden="true">→</span>
        </Link>
        <Link href={ROUTES.hire} className="btn btn-lg btn-ink">
          Hire for a role<span aria-hidden="true">→</span>
        </Link>
      </PageHero>

      <section className="section-tail">
        <div className="wrap stack" style={{ gap: 40 }}>
          <nav aria-label="Jump to an industry" className="jump" data-reveal="up">
            {INDUSTRIES.map((i) => (
              <a key={i.slug} href={`#${i.slug}`} className={`jump-chip${i.live ? " is-live" : ""}`}>
                <span className="jump-n">{i.n}</span>
                {i.t}
              </a>
            ))}
          </nav>

          <div className="ind-detail-grid">
            {INDUSTRIES.map((c, idx) => (
              <article
                key={c.slug}
                id={c.slug}
                className={`ind-detail${c.live ? " is-live" : ""}`}
                data-reveal="up"
                style={delay((idx % 2) * 80)}
              >
                <header className="ind-detail-head">
                  <span className="ind-icon">
                    <Icon d={c.icon} size={26} />
                  </span>
                  <div className="stack" style={{ gap: 4, flex: 1 }}>
                    <span className="pipe-n" style={{ color: "var(--muted)" }}>
                      {c.n}
                    </span>
                    <h2 className="ind-detail-t">{c.t}</h2>
                  </div>
                  <span className={`status ${c.live ? "st-live" : "st-upcoming"}`}>
                    {c.live ? "Hiring now" : "Opening in phases"}
                  </span>
                </header>
                <ul className="role-list">
                  {c.roles.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                {c.note && <p className="ind-note">{c.note}</p>}
                <footer className="ind-detail-foot">
                  <Link href={ROUTES.findWork}>{c.live ? "Apply for these roles" : "Register your interest"} →</Link>
                  <Link href={c.live ? ROUTES.hire : ROUTES.rfq}>{c.live ? "Hire now" : "Raise a requirement"} →</Link>
                </footer>
              </article>
            ))}
          </div>

          <p className="disclaimer" data-reveal="up">
            Job listings, training courses, locations, required qualifications and indicative wages are added to each
            industry as they are confirmed. Wages are shown only where verified with the employer.
          </p>
        </div>
      </section>
    </MarketingPage>
  );
}
