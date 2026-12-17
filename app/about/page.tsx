import type { Metadata } from "next";
import Link from "next/link";
import MarketingPage, { PageHero, SectionHead, delay } from "@/components/landing/MarketingPage";
import { PHOTOS } from "@/lib/photos";
import { COMPARE, EMPLOYER_SERVICES, PILLARS, REVENUE_MODEL, ROUTES } from "@/lib/landing-data";
import { ENGINES, ROADMAP } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "About",
  description: "Bluecoller is building India's blue-collar workforce ecosystem: jobs, skills, verification and partnerships on one platform.",
};

export default function AboutPage() {
  return (
    <MarketingPage>
      <PageHero
        image={PHOTOS.factoryWorker}
        eyebrow="ABOUT BLUECOLLER"
        title="India's workforce."
        accent="India's future."
        lede={
          <>
            <p className="hero-tagline" style={{ marginBottom: 12 }}>
              Learn. Work. Grow.
            </p>
            <p>
              We connect workers, employers, training institutions and industry partners through skills, technology and
              employment opportunities: from learning a skill to finding a job, on one platform.
            </p>
          </>
        }
      />

      {/* Six pillars */}
      <section className="section-tail">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead eyebrow="WHAT WE DO" title="Six pillars, one connected platform." />
          <div className="family-grid">
            {PILLARS.map((p, i) => (
              <Link key={p.n} href={p.href} className="family family-link" data-reveal="up" style={delay((i % 3) * 70)}>
                <span className="why-n">{p.n}</span>
                <span className="item-title">{p.t}</span>
                <span className="item-desc">{p.d}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Engines */}
      <section className="dark section">
        <div className="dark-glow" />
        <div className="wrap stack" style={{ position: "relative", gap: 48 }}>
          <div data-reveal="up" className="section-head" style={{ maxWidth: 760 }}>
            <div className="eyebrow">OUR BUSINESS MODEL</div>
            <h2 className="h2">Three engines, one workforce ecosystem.</h2>
          </div>
          <div className="pipeline">
            {ENGINES.map((e, i) => (
              <div key={e.t} className="pipe-step" data-reveal="up" style={delay(i * 100)}>
                <span className="pipe-n">0{i + 1}</span>
                <span className="pipe-t">{e.t}</span>
                <div className="pipe-d">{e.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Employer services */}
      <section id="employers" className="section">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead
            eyebrow="EMPLOYER SERVICES"
            title="Your workforce. Your requirements. Our verified talent network."
            lede="Finding dependable workers shouldn't be complicated. Employers are verified before any job listing or RFQ is published."
            max={820}
          />
          <div className="family-grid">
            {EMPLOYER_SERVICES.map((s, i) => (
              <div key={s.t} className="family" data-reveal="up" style={delay((i % 3) * 70)}>
                <div className="item-title">{s.t}</div>
                <div className="item-desc">{s.d}</div>
              </div>
            ))}
          </div>
          <div className="btn-row" data-reveal="up">
            <Link href={ROUTES.hire} className="btn btn-lg btn-primary">
              Post a requirement<span aria-hidden="true">→</span>
            </Link>
            <Link href={ROUTES.rfq} className="btn btn-lg btn-outline">
              Raise a bulk RFQ
            </Link>
          </div>
        </div>
      </section>

      {/* Not an agency */}
      <section className="compare section">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead eyebrow="NOT A STAFFING AGENCY" title="A transparent hiring platform." />
          <div className="stack" style={{ gap: 12 }}>
            <div className="cmp-grid cmp-labels">
              <span>TRADITIONAL AGENCY</span>
              <span>BLUECOLLER</span>
            </div>
            {COMPARE.map((r) => (
              <div key={r.k} className="cmp-grid">
                <div data-reveal="left" className="cmp-cell cmp-old">
                  <span className="cmp-k">{r.k}</span>
                  <span className="cmp-v">{r.old}</span>
                </div>
                <div data-reveal="right" className="cmp-cell cmp-new">
                  <span className="cmp-k">{r.k}</span>
                  <span className="cmp-v">{r.neu}</span>
                </div>
              </div>
            ))}
          </div>
          <p data-reveal="up" className="disclaimer">
            In direct hiring, Bluecoller connects workers and employers; it is not the employer. The job, wages and
            working terms are agreed between the two of you. In contract staffing, the contractor named in the agreement
            is the employer. Workers are never charged to register, apply, interview or be placed. See our{" "}
            <Link href="/legal/terms">Terms</Link>, <Link href="/legal/privacy">Privacy Policy</Link> and{" "}
            <Link href="/legal/policies">Operational Policies</Link>.
          </p>
        </div>
      </section>

      {/* Revenue model */}
      <section className="section">
        <div className="wrap two-col">
          <SectionHead
            eyebrow="HOW WE EARN"
            title="Free for workers. Transparent for everyone else."
            lede="We never charge workers to access job opportunities. Employers, partners and learners pay published, clearly stated fees."
          />
          <div className="data-table" data-reveal="up">
            <div className="data-head">
              <span>Who</span>
              <span>Model</span>
            </div>
            {REVENUE_MODEL.map(([k, v]) => (
              <div key={k} className="data-row">
                <span className="data-k">{k}</span>
                <span className="data-v">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="band section">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead
            eyebrow="WHERE WE ARE"
            title="Starting narrow, on purpose."
            lede="Two cities and two launch categories first, so every profile is checked properly before we add more."
          />
          <div className="roadmap">
            {ROADMAP.map((r, i) => (
              <div key={r.phase} className={`road${i === 0 ? " is-now" : ""}`} data-reveal="up" style={delay(i * 100)}>
                <div className="row-between">
                  <span className="item-title">{r.phase}</span>
                  <span className={`status ${i === 0 ? "st-live" : "st-upcoming"}`}>{r.state}</span>
                </div>
                <ul className="role-list">
                  {r.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workforce intelligence */}
      <section className="section">
        <div className="wrap two-col">
          <SectionHead
            eyebrow="LOOKING AHEAD · WORKFORCE INTELLIGENCE"
            title="The India Workforce Demand Map."
          />
          <div className="stack" style={{ gap: 16 }} data-reveal="up">
            <p className="body-lg">
              Over time, Bluecoller will show which occupations and skills are in demand by state and district, which
              industries are hiring, indicative wage ranges from collected data, and where skills are in short supply.
            </p>
            <p className="body-lg">
              Every figure will say whether it comes from live vacancies, historical hiring or an estimate.
            </p>
            <div>
              <span className="status st-upcoming">Planned</span>
            </div>
          </div>
        </div>
      </section>

      {/* Founder note */}
      <section className="section-tail">
        <div className="wrap hero-inner" style={{ alignItems: "stretch" }}>
          <div data-reveal="up" className="stack" style={{ gap: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <span className="eyebrow">WHY WE&apos;RE BUILDING THIS</span>
              <span className="tag-draft" style={{ padding: "3px 8px" }}>
                DRAFT · FOUNDER TO EDIT
              </span>
            </div>
            <p className="founder-quote">
              Across the Ahmedabad–Vadodara corridor, most blue-collar jobs are filled through agents. The worker rarely
              knows what the employer pays. The employer rarely knows who is coming until the first shift. Both sides
              pay for that gap.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div className="founder-avatar" />
              <div>
                <div style={{ fontWeight: 600 }}>[Founder name]</div>
                <div style={{ fontSize: 14, color: "var(--muted)" }}>Founder, Bluecoller · Vadodara</div>
              </div>
            </div>
          </div>
          <div data-reveal="up" style={delay(120)} className="placeholder-box">
            <div className="item-title" style={{ fontSize: 22 }}>
              Success stories
            </div>
            <p className="body-lg" style={{ fontSize: 16 }}>
              Real placements and outcomes will appear here as they happen. Until then, this space stays empty rather
              than filled with anything made up.
            </p>
            <div className="mono-label" style={{ fontSize: 13 }}>
              0 placements published · updated as they happen
            </div>
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}
