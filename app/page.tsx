import type { CSSProperties } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import Faq from "@/components/landing/Faq";
import LandingMotion from "@/components/landing/LandingMotion";
import SiteNav from "@/components/landing/SiteNav";
import {
  CARD_CHECKS,
  CATEGORIES,
  COMPARE,
  NAV_LINKS,
  PIPELINE,
  PRICES,
  ROUTES,
  TRACKS,
  TRUST,
  inr,
} from "@/lib/landing-data";

/** Stagger delay for a [data-reveal] element. */
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;
/** Extra delay before a [data-draw] stroke starts drawing. */
const draw = (ms: number) => ({ "--draw": `${ms}ms` }) as CSSProperties;

export default function LandingPage() {
  return (
    <>
      <LandingMotion />
      <SiteNav />

      {/* ───── Hero ───── */}
      <header id="top" className="hero">
        <div className="hero-blobs" data-parallax>
          <div className="blob blob-1" />
          <div className="blob blob-2" />
          <div className="blob blob-3" />
        </div>
        <div className="hero-grid" />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <div data-reveal="up" className="eyebrow hero-kicker">
              <span className="dot" />
              NOW LAUNCHING · AHMEDABAD &amp; VADODARA
            </div>
            <h1>
              <span data-reveal="up" style={delay(80)}>Verified drivers and</span>
              <span data-reveal="up" style={delay(180)}>warehouse staff, hired</span>
              <span data-reveal="up" style={delay(280)} className="accent">without a middleman.</span>
            </h1>
            <p data-reveal="up" style={delay(400)} className="hero-lede">
              Verified work. Verified people. No middlemen. Every profile shows which checks it passed, and every
              employer sees the per-hire fee before confirming.
            </p>
            <div data-reveal="up" style={delay(520)} className="btn-row">
              <Link href={ROUTES.hire} className="btn btn-lg btn-primary">
                Hire Workers<span aria-hidden="true">→</span>
              </Link>
              <Link href={ROUTES.findWork} className="btn btn-lg btn-ink">
                Find Work<span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div data-reveal="up" data-draw-group="1" style={delay(600)} className="profile-card">
            <div className="row-between">
              <span className="mono-label">EXAMPLE PROFILE</span>
              <span className="pill-approved">Approved</span>
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <div className="profile-title">Driver · LMV + Commercial</div>
              <div className="profile-sub">3+ years · Vadodara</div>
            </div>
            <div className="check-list">
              {CARD_CHECKS.map((c) => (
                <div key={c.t} className="check-row">
                  <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
                    <circle cx="13" cy="13" r="11.5" fill="none" stroke={c.ring} strokeWidth="1.5" strokeDasharray={c.dash} />
                    <path data-draw="" pathLength={1} style={draw(c.delay)} d={c.path} fill="none" stroke="#2A3FD1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="stack" style={{ gap: 2 }}>
                    <span className="check-title">{c.t}</span>
                    <span className="check-desc">{c.d}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="row-between fee-line">
              <span>Per-hire fee</span>
              <span>Shown before you confirm</span>
            </div>
          </div>
        </div>
      </header>

      {/* ───── Trust strip ───── */}
      <section id="trust" className="trust">
        <div className="wrap trust-grid">
          {TRUST.map((t) => (
            <div key={t.t} data-draw-group="1" className="trust-item">
              <svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true">
                <path data-draw="" pathLength={1} style={draw(0)} d={t.icon} fill="none" stroke="#2A3FD1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path data-draw="" pathLength={1} style={draw(700)} d="M14.5 17.5l2 2 4-4.5" fill="none" stroke="#E8912D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="item-title">{t.t}</div>
              <div className="item-desc">{t.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ───── How it works ───── */}
      <section id="how" data-how className="section">
        <div className="wrap stack" style={{ gap: 56 }}>
          <div data-reveal="up" className="section-head" style={{ maxWidth: 680 }}>
            <div className="eyebrow">HOW IT WORKS</div>
            <h2 className="h2">Three steps on each side. Nothing happens off-screen.</h2>
          </div>
          <div className="tracks">
            {TRACKS.map((tr) => (
              <div key={tr.title} className="track">
                <div className="track-head">
                  <div className="track-title">{tr.title}</div>
                  <Link href={tr.href} className="track-cta">{tr.cta} →</Link>
                </div>
                <div className="steps">
                  <div className="steps-rail" />
                  <div className="steps-line" data-line />
                  {tr.steps.map((s, i) => (
                    <div key={s.n} className="step" data-step={i}>
                      <div className="step-num">{s.n}</div>
                      <div className="step-title">{s.t}</div>
                      <div className="step-desc">{s.d}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Verification pipeline ───── */}
      <section className="dark section">
        <div className="dark-glow" />
        <div className="wrap stack" style={{ position: "relative", gap: 56 }}>
          <div data-reveal="up" className="section-head" style={{ maxWidth: 760 }}>
            <div className="eyebrow">VERIFICATION, STEP BY STEP</div>
            <h2 className="h2">&ldquo;Verified&rdquo; means these four checks. Employers see which ones passed.</h2>
          </div>
          <div data-draw-group="1" className="pipeline">
            {PIPELINE.map((p) => (
              <div key={p.n} className="pipe-step">
                <div className="pipe-head">
                  <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
                    <circle cx="28" cy="28" r="26" fill="none" stroke={p.ring} strokeWidth="2" strokeDasharray={p.dash} />
                    <path data-draw="" pathLength={1} style={draw(p.delay)} d="M18 28.5l7 7 13-15" fill="none" stroke={p.check} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="pipe-rule" />
                </div>
                <div className="pipe-name">
                  <span className="pipe-n">{p.n}</span>
                  <span className="pipe-t">{p.t}</span>
                </div>
                <div className="pipe-d">{p.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Categories ───── */}
      <section id="categories" className="section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <div data-reveal="up" className="cat-head">
            <div className="section-head" style={{ maxWidth: 640 }}>
              <div className="eyebrow">CATEGORIES</div>
              <h2 className="h2">Built for every site, floor and shift.</h2>
            </div>
            <div className="legend">
              <span className="dot" />
              Live at launch. Others open city by city.
            </div>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map((c, i) => (
              <div key={c.t} data-reveal="up" style={delay(i * 60)}>
                <div className={`cat-card${c.live ? " is-live" : ""}`}>
                  <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
                    <path d={c.icon} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div className="cat-text">
                    <div className="item-title">{c.t}</div>
                    <div className="cat-roles">{c.roles}</div>
                  </div>
                  {c.live && <span className="cat-badge">Launch focus</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Pricing ───── */}
      <section id="pricing" className="section-tail">
        <div className="wrap two-col">
          <div data-reveal="up" className="stack" style={{ gap: 20 }}>
            <div className="eyebrow">PRICING</div>
            <h2 className="h2">Our fee, published. Paid once, per hire.</h2>
            <p className="body-lg">
              Agencies usually add a margin to the worker&apos;s monthly wage, and you never see it. We charge a one-time
              fee per confirmed hire, by category. The exact amount is shown on screen before you confirm.
            </p>
            <div className="ticks">
              <div className="tick"><span>✓</span>No fee to post a requirement or view verified profiles</div>
              <div className="tick"><span>✓</span>No monthly margin on the worker&apos;s wage</div>
              <div className="tick"><span>✓</span>No retainer, no minimum volume</div>
            </div>
          </div>
          <div data-reveal="up" style={delay(120)} className="price-table">
            <div className="price-head">
              <span>Per-hire fee by category</span>
              <span className="tag-draft">PLACEHOLDER FIGURES</span>
            </div>
            {PRICES.map(([t, lo, hi]) => (
              <div key={t} className="price-row">
                <span className="price-role">{t}</span>
                <span className="price-amt">
                  ₹<span data-count={lo}>{inr(lo)}</span>–<span data-count={hi}>{inr(hi)}</span>
                </span>
              </div>
            ))}
            <div className="price-note">
              One-time, per confirmed hire, excluding GST. Final fee depends on role seniority and is shown before you
              confirm.
            </div>
          </div>
        </div>
      </section>

      {/* ───── Not an agency ───── */}
      <section className="compare section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <div data-reveal="up" className="section-head" style={{ maxWidth: 700 }}>
            <div className="eyebrow">NOT A STAFFING AGENCY</div>
            <h2 className="h2">A transparent hiring platform.</h2>
          </div>
          <div className="stack" style={{ gap: 12 }}>
            <div className="cmp-grid cmp-labels">
              <span>TRADITIONAL AGENCY</span>
              <span>BLUECOLLAR</span>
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
            BlueCollar connects workers and employers; it is not the employer. The job, wages and working terms are
            agreed between the two of you. Personal data is collected only to verify and match, and handled in line
            with India&apos;s Digital Personal Data Protection Act, 2023. <a href="#">Read the Privacy Policy</a>.
          </p>
        </div>
      </section>

      {/* ───── Founder note ───── */}
      <section className="section">
        <div className="wrap hero-inner" style={{ alignItems: "stretch" }}>
          <div data-reveal="up" className="stack" style={{ gap: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <span className="eyebrow">WHY WE&apos;RE BUILDING THIS</span>
              <span className="tag-draft" style={{ padding: "3px 8px" }}>DRAFT · FOUNDER TO EDIT</span>
            </div>
            <p className="founder-quote">
              Across the Ahmedabad–Vadodara corridor, most driver and warehouse jobs are filled through agents. The
              worker rarely knows what the employer pays. The employer rarely knows who is coming until the first
              shift. Both sides pay for that gap.
            </p>
            <p className="body-lg" style={{ lineHeight: 1.65 }}>
              We&apos;re starting narrow on purpose: two cities, two categories, so every profile can be checked
              properly before we add more. The fee is on this page so nobody has to ask what it is.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div className="founder-avatar" />
              <div>
                <div style={{ fontWeight: 600 }}>[Founder name]</div>
                <div style={{ fontSize: 14, color: "var(--muted)" }}>Founder, BlueCollar · Vadodara</div>
              </div>
            </div>
          </div>
          <div data-reveal="up" style={delay(120)} className="placeholder-box">
            <div className="item-title" style={{ fontSize: 22 }}>Placements and reviews</div>
            <p className="body-lg" style={{ fontSize: 16 }}>
              We&apos;re building this in the open. Real placements and reviews will appear here as they happen. Until
              then, this space stays empty rather than filled with anything made up.
            </p>
            <div className="mono-label" style={{ fontSize: 13 }}>0 placements published · updated as they happen</div>
          </div>
        </div>
      </section>

      {/* ───── FAQ ───── */}
      <section className="section-tail">
        <div className="stack" style={{ maxWidth: 880, margin: "0 auto", gap: 40 }}>
          <div data-reveal="up" className="section-head">
            <div className="eyebrow">FAQ</div>
            <h2 className="h2">The hard questions, answered.</h2>
          </div>
          <Faq />
        </div>
      </section>

      {/* ───── Final CTA ───── */}
      <section className="cta">
        <svg viewBox="0 0 64 64" aria-hidden="true" className="cta-mark">
          <polygon points="8,33 16,25 29,38 29,53" fill="#FFFFFF" />
          <polygon points="33,38 50,13 58,20 33,53" fill="#FFFFFF" />
        </svg>
        <div className="wrap stack" style={{ position: "relative", gap: 32 }}>
          <h2 data-reveal="up">See the people and the price before you commit.</h2>
          <div data-reveal="up" style={delay(120)} className="btn-row">
            <Link href={ROUTES.hire} className="btn btn-lg btn-amber">
              Hire Workers<span aria-hidden="true">→</span>
            </Link>
            <Link href={ROUTES.findWork} className="btn btn-lg btn-white">
              Find Work<span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap stack" style={{ gap: 48 }}>
        <div className="footer-grid">
          <div className="stack" style={{ gap: 16 }}>
            <Logo size={30} color="#6F80F7" accent="#C3CAFF" textColor="#F5F3EE" />
            <div style={{ fontSize: 15, lineHeight: 1.55 }}>
              Verified work. Verified people.
              <br />
              No middlemen.
            </div>
          </div>
          <div className="footer-col">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href.startsWith("#") ? `/${l.href}` : l.href}>{l.label}</Link>
            ))}
          </div>
          <div className="footer-col">
            <a href="#">Worker Terms</a>
            <a href="#">Employer Terms</a>
            <a href="#">Privacy Policy</a>
          </div>
          <div className="footer-col">
            <span>Ahmedabad • Vadodara • Gujarat</span>
            <span>[phone number]</span>
            <span>[email address]</span>
          </div>
        </div>
        <div className="footer-base">© 2026 BlueCollar. A hiring platform, not an employer or staffing agency.</div>
      </div>
    </footer>
  );
}
