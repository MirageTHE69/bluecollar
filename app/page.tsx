import Link from "next/link";
import Faq from "@/components/landing/Faq";
import MarketingPage, { Icon, Photo, SectionHead, StatusTag, Ticks, delay, draw } from "@/components/landing/MarketingPage";
import { PHOTOS } from "@/lib/photos";
import { INDUSTRIES } from "@/lib/industries";
import {
  AUDIENCES,
  CURRENT_COVERAGE,
  EMPLOYER_CAN,
  FUTURE_COURSES,
  JOIN_WAYS,
  PASSPORT_CHECKS,
  PILLARS,
  PIPELINE,
  ROUTES,
  TRACKS,
  WHY,
} from "@/lib/landing-data";
import { EMPLOYER_PLANS } from "@/lib/plans";

/** One photo per audience card, in AUDIENCES order. */
const AUD_PHOTOS = [PHOTOS.factoryWorker, PHOTOS.warehouse, PHOTOS.electronicsTrainer, PHOTOS.acTrainingLab];

/** The "real work" mosaic. The first tile is the large one. */
const MOSAIC = [
  { photo: PHOTOS.welder, t: "Welding & fabrication" },
  { photo: PHOTOS.textileWorker, t: "Textiles & apparel" },
  { photo: PHOTOS.warehousePicker, t: "Warehousing" },
  { photo: PHOTOS.electrician, t: "Electrical" },
  { photo: PHOTOS.mechanic, t: "Automotive" },
];

export default function LandingPage() {
  return (
    <MarketingPage>
      {/* ───── 1 · Main banner ───── */}
      <header id="top" className="hero hero-home">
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
              INDIA&apos;S DIGITAL WORKFORCE PASSPORT &amp; HIRING NETWORK
            </div>
            <h1>
              <span data-reveal="up" style={delay(80)}>Connecting India&apos;s</span>
              <span data-reveal="up" style={delay(180)}>workforce with India&apos;s</span>
              <span data-reveal="up" style={delay(280)} className="accent">opportunities.</span>
            </h1>
            <p data-reveal="up" style={delay(360)} className="hero-tagline">
              Learn Skills. Find Jobs. Build Careers. Hire Verified Talent.
            </p>
            <p data-reveal="up" style={delay(420)} className="hero-lede">
              Bluecoller brings workers, employers, training institutions and industry partners together on one
              platform. Whether you&apos;re looking for a job, searching for skilled workers, upgrading your skills or
              building a training centre, Bluecoller helps you move forward.
            </p>
            <div data-reveal="up" style={delay(520)} className="btn-row">
              <Link href={ROUTES.findWork} className="btn btn-lg btn-primary">
                Create my work profile<span aria-hidden="true">→</span>
              </Link>
              <Link href={ROUTES.hire} className="btn btn-lg btn-ink">
                Tell us who you need<span aria-hidden="true">→</span>
              </Link>
            </div>
            <p data-reveal="up" style={delay(560)} className="hero-free">
              Register free. No CV needed. Your first job posting is free.
            </p>
            <div data-reveal="up" style={delay(600)} className="hero-links">
              <Link href={ROUTES.skills}>Learn Skills →</Link>
              <Link href={ROUTES.franchise}>Become a Partner →</Link>
            </div>
            <p data-reveal="up" style={delay(660)} className="coverage">
              <span className="coverage-dot" />
              {CURRENT_COVERAGE}
            </p>
          </div>

          <div data-reveal="up" style={delay(500)} className="hero-visual">
            <Photo photo={PHOTOS.constructionSite} className="hero-visual-photo" eager />
            <div className="hero-visual-tag">
              <span className="coverage-dot" />
              Hiring now in Ahmedabad &amp; Vadodara
            </div>
          <div data-draw-group="1" className="profile-card">
            <div className="row-between">
              <span className="mono-label">SAMPLE WORKFORCE PASSPORT</span>
              <span className="pill-approved">Available now</span>
            </div>
            <div className="stack" style={{ gap: 4 }}>
              <span className="mono-label">BC-IND-GJ-AHM-000124</span>
              <div className="profile-title">Welder</div>
              <div className="profile-sub">8 years · Ahmedabad · Available immediately</div>
            </div>
            <div className="check-list">
              {PASSPORT_CHECKS.map((c) => (
                <div key={c.t} className={`check-row${c.done ? "" : " is-pending"}`}>
                  <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
                    <circle
                      cx="13"
                      cy="13"
                      r="11.5"
                      fill="none"
                      stroke={c.done ? "#2A3FD1" : "#B9B4A8"}
                      strokeWidth="1.5"
                      strokeDasharray={c.done ? "none" : "3 3"}
                    />
                    {c.done && (
                      <path data-draw="" pathLength={1} style={draw(c.delay)} d={c.path} fill="none" stroke="#2A3FD1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    )}
                  </svg>
                  <div className="stack" style={{ gap: 2 }}>
                    <span className="check-title">{c.t}</span>
                    <span className="check-desc">{c.d}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="fee-line card-note">
              Each check is listed on its own. No blanket &ldquo;fully verified&rdquo; badge.
            </div>
          </div>
          </div>
        </div>
      </header>

      {/* ───── Six pillars ───── */}
      <section className="trust" aria-label="What Bluecoller does">
        <div className="wrap pillar-grid">
          {PILLARS.map((p, i) => (
            <Link key={p.n} href={p.href} className="pillar" data-reveal="up" style={delay(i * 60)}>
              <span className="pillar-n">{p.n}</span>
              <span className="pillar-t">{p.t}</span>
              <span className="pillar-d">{p.d}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ───── Real work mosaic ───── */}
      <section className="section mosaic-section">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div data-reveal="up" className="cat-head">
            <SectionHead eyebrow="REAL WORK. REAL PEOPLE." title="Built for the people who build India." max={640} />
            <p className="body-lg mosaic-lede">
              Welders, tailors, electricians, drivers, warehouse teams and technicians. Skilled work deserves a
              profile that shows it.
            </p>
          </div>
          <div className="mosaic">
            {MOSAIC.map((m, i) => (
              <Photo
                key={m.t}
                photo={m.photo}
                className={`mosaic-tile${i === 0 ? " is-big" : ""}`}
                caption={m.t}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ───── 2 · Who we serve ───── */}
      <section id="who" className="section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <SectionHead eyebrow="WHO WE SERVE" title="One platform. Four important communities." />
          <div className="aud-grid">
            {AUDIENCES.map((a, i) => (
              <Link key={a.t} href={a.href} className="aud-card has-photo" data-reveal="up" style={delay(i * 80)}>
                <Photo photo={AUD_PHOTOS[i]} className="aud-photo" />
                <span className="aud-icon">
                  <Icon d={a.icon} size={26} />
                </span>
                <span className="item-title">{a.t}</span>
                <span className="item-desc">{a.d}</span>
                <span className="aud-cta">{a.cta} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───── 3 · Industries ───── */}
      <section id="categories" className="band section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <div data-reveal="up" className="cat-head">
            <div className="section-head" style={{ maxWidth: 680 }}>
              <div className="eyebrow">INDUSTRIES</div>
              <h2 className="h2">Opportunities across industries and occupations.</h2>
            </div>
            <div className="legend">
              <span className="dot" />
              Hiring now in Ahmedabad &amp; Vadodara. Others open in phases.
            </div>
          </div>
          <div className="ind-grid">
            {INDUSTRIES.map((c, i) => (
              <Link
                key={c.slug}
                href={`${ROUTES.industries}#${c.slug}`}
                className={`ind-card${c.live ? " is-live" : ""}`}
                data-reveal="up"
                style={delay((i % 6) * 50)}
              >
                <span className="ind-icon">
                  <Icon d={c.icon} size={24} />
                </span>
                <span className="ind-text">
                  <span className="ind-t">{c.t}</span>
                  <span className="ind-r">{c.roles
                    .slice(0, 3)
                    .map((r, j) => {
                      const s = r.split(":")[0];
                      return j > 0 && /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
                    })
                    .join(", ")}</span>
                </span>
                {c.live && <span className="cat-badge">Hiring now</span>}
              </Link>
            ))}
          </div>
          <div data-reveal="up">
            <Link href={ROUTES.industries} className="btn btn-lg btn-outline">
              Explore all 18 industries<span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ───── 4 · Skill development ───── */}
      <section id="skills" className="section">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 24 }}>
            <SectionHead
              eyebrow="SKILL DEVELOPMENT & FUTURE TECHNOLOGIES"
              title="Learn today. Work tomorrow."
              lede="Practical, industry-oriented learning pathways that prepare workers for changing workplace requirements, delivered through our own and partner-operated centres."
            />
            <div data-reveal="up" className="status-legend">
              <span className="status st-available">Available</span>
              <span className="status st-partner">Partner-delivered</span>
              <span className="status st-upcoming">Upcoming</span>
            </div>
            <div data-reveal="up">
              <Link href={ROUTES.skills} className="btn btn-lg btn-primary">
                Explore Skill Development<span aria-hidden="true">→</span>
              </Link>
            </div>
            <Photo photo={PHOTOS.technician} className="section-photo" caption="Hands-on technician training, New Delhi" />
          </div>
          <div className="course-list">
            {FUTURE_COURSES.map((c, i) => (
              <div key={c.t} className="course-row" data-reveal="up" style={delay(i * 50)}>
                <div className="stack" style={{ gap: 2 }}>
                  <span className="course-t">{c.t}</span>
                  <span className="course-d">{c.d}</span>
                </div>
                <StatusTag status={c.status} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── 5 · Employer hiring solutions ───── */}
      <section id="employers" className="section-tail">
        <div className="wrap emp-panel">
          <div className="stack" style={{ gap: 20 }}>
            <div className="eyebrow">EMPLOYER HIRING SOLUTIONS</div>
            <h2 className="h2">The right people. The right skills. The right time.</h2>
            <p className="body-lg">
              From a single driver to a full warehouse shift, find dependable workers through structured job postings,
              verified profiles and recruitment services.
            </p>
            <div className="btn-row" style={{ paddingTop: 8 }}>
              <Link href={ROUTES.hire} className="btn btn-lg btn-primary">
                Post Your Requirement<span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div className="stack" style={{ gap: 14 }}>
            <Photo photo={PHOTOS.team} className="section-photo is-short" />
            <div className="mono-label">EMPLOYERS CAN</div>
            <Ticks items={EMPLOYER_CAN} />
          </div>
        </div>
      </section>

      {/* ───── 6 · Workforce RFQs ───── */}
      <section id="rfq" className="dark section">
        <div className="dark-photo" style={{ backgroundImage: `url(${PHOTOS.logistics.src})` }} />
        <div className="dark-glow" />
        <div className="wrap two-col" style={{ position: "relative", alignItems: "center" }}>
          <div data-reveal="up" className="stack" style={{ gap: 24 }}>
            <div className="eyebrow">WORKFORCE RFQs · B2B</div>
            <h2 className="h2">Looking for 10, 50, 100 or 500 workers? Let the right partners respond.</h2>
            <p className="body-lg on-dark">
              Publish one structured workforce requirement and receive proposals from verified manpower suppliers and
              recruitment partners. Your company is verified before any partner sees the request.
            </p>
            <div className="btn-row">
              <Link href={`${ROUTES.rfq}#post`} className="btn btn-lg btn-amber">
                Submit Workforce RFQ<span aria-hidden="true">→</span>
              </Link>
              <Link href={`${ROUTES.rfq}#how`} className="btn btn-lg btn-ghost-dark">
                How it works
              </Link>
            </div>
          </div>
          <div data-reveal="up" style={delay(150)} className="rfq-card">
            <div className="row-between">
              <span className="mono-label on-dark-muted">SAMPLE RFQ</span>
              <span className="tag-draft on-dark-tag">ILLUSTRATIVE</span>
            </div>
            <div className="rfq-title">Warehouse expansion · Sanand, Gujarat</div>
            <div className="rfq-rows">
              {[
                ["Roles", "Pickers, packers, forklift operators, supervisors"],
                ["Headcount", "120 workers"],
                ["Shifts", "Rotational, 3 shifts"],
                ["Duration", "6–12 months"],
                ["Engagement", "Contract staffing"],
                ["Deployment", "Within 30 days"],
              ].map(([k, v]) => (
                <div key={k} className="rfq-row">
                  <span>{k}</span>
                  <span>{v}</span>
                </div>
              ))}
            </div>
            <div className="rfq-foot">
              <span>Quotes from verified partners</span>
              <span className="rfq-count">Compare &amp; award</span>
            </div>
          </div>
        </div>
      </section>

      {/* ───── How it works ───── */}
      <section id="how" data-how className="section">
        <div className="wrap stack" style={{ gap: 56 }}>
          <SectionHead eyebrow="HOW IT WORKS" title="Three steps on each side. Nothing happens off-screen." max={680} />
          <div className="tracks">
            {TRACKS.map((tr) => (
              <div key={tr.title} className="track">
                <div className="track-head">
                  <div className="track-title">{tr.title}</div>
                  <Link href={tr.href} className="track-cta">
                    {tr.cta} →
                  </Link>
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

      {/* ───── Verification ───── */}
      <section id="trust" className="dark section">
        <div className="dark-glow" />
        <div className="wrap stack" style={{ position: "relative", gap: 56 }}>
          <div data-reveal="up" className="cat-head">
            <div className="section-head" style={{ maxWidth: 760 }}>
              <div className="eyebrow">VERIFICATION, STEP BY STEP</div>
              <h2 className="h2">&ldquo;Verified&rdquo; means specific checks. Employers see which ones passed.</h2>
            </div>
            <Link href={ROUTES.verification} className="track-cta on-dark-link">
              The Workforce Passport →
            </Link>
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

      {/* ───── Ways to join ───── */}
      <section id="join" className="band section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <div className="join-head">
            <SectionHead
              eyebrow="FOR WORKERS"
              title="Your free work profile, in 60 seconds."
              lede="No CV, no fee. Tell us what work you do and where, and employers can find you."
            />
            <Photo photo={PHOTOS.garmentWorker} className="section-photo is-short" />
          </div>
          <div className="join-grid">
            {JOIN_WAYS.map((w, i) => (
              <div key={w.t} className="label-card" data-reveal="up" style={delay((i % 3) * 70)}>
                <StatusTag status={w.status} />
                <div className="item-title">{w.t}</div>
                <div className="item-desc">{w.d}</div>
              </div>
            ))}
          </div>
          <div data-reveal="up">
            <Link href={ROUTES.findWork} className="btn btn-lg btn-primary">
              Create my work profile<span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ───── Pricing ───── */}
      <section id="pricing" className="section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <SectionHead
            eyebrow="PRICING"
            title="Free for workers. Simple plans for employers."
            lede="Your first job posting is free. Introductory launch prices. Prefer no plan? Pay only per confirmed hire."
          />
          <div className="plan-grid">
            {EMPLOYER_PLANS.map((p, i) => (
              <div key={p.t} className={`plan-card${p.popular ? " is-popular" : ""}`} data-reveal="up" style={delay(i * 60)}>
                {p.popular && <span className="plan-badge">Most popular</span>}
                <div className="plan-t">{p.t}</div>
                <div className="plan-price">{p.price}</div>
                <div className="plan-per">{p.per}</div>
                {p.gst && <div className="plan-gst">{p.gst}</div>}
                <div className="plan-for">{p.for}</div>
              </div>
            ))}
          </div>
          <div data-reveal="up" className="btn-row">
            <Link href={ROUTES.pricing} className="btn btn-lg btn-primary">
              See full pricing<span aria-hidden="true">→</span>
            </Link>
            <Link href={ROUTES.hire} className="btn btn-lg btn-outline">
              Post your first job free
            </Link>
          </div>
        </div>
      </section>

      {/* ───── 7 · Why Bluecoller ───── */}
      <section className="band section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <SectionHead eyebrow="WHY BLUECOLLER" title="Built on verification, transparency and skills." />
          <div className="why-grid">
            {WHY.map((w, i) => (
              <div key={w.t} className="why-item" data-reveal="up" style={delay((i % 4) * 60)}>
                <span className="why-n">{String(i + 1).padStart(2, "0")}</span>
                <div className="item-title">{w.t}</div>
                <div className="item-desc">{w.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── FAQ ───── */}
      <section className="section">
        <div className="stack" style={{ maxWidth: 880, margin: "0 auto", gap: 40 }}>
          <SectionHead eyebrow="FAQ" title="The hard questions, answered." />
          <Faq />
        </div>
      </section>

      {/* ───── 8 · Join the network ───── */}
      <section className="cta cta-photo">
        <div className="cta-bg" style={{ backgroundImage: `url(${PHOTOS.constructionTeam.src})` }} />
        <svg viewBox="0 0 64 64" aria-hidden="true" className="cta-mark">
          <polygon points="8,33 16,25 29,38 29,53" fill="#FFFFFF" />
          <polygon points="33,38 50,13 58,20 33,53" fill="#FFFFFF" />
        </svg>
        <div className="wrap stack" style={{ position: "relative", gap: 24 }}>
          <div className="eyebrow cta-eyebrow">JOIN THE BLUECOLLER NETWORK</div>
          <h2 data-reveal="up">Be part of India&apos;s changing workforce ecosystem.</h2>
          <p data-reveal="up" className="cta-lede">
            Workers, employers, training institutions, recruitment partners and franchise entrepreneurs are invited to
            join.
          </p>
          <div data-reveal="up" style={delay(120)} className="btn-row">
            <Link href={ROUTES.findWork} className="btn btn-lg btn-amber">
              Register Now<span aria-hidden="true">→</span>
            </Link>
            <Link href={ROUTES.institutions} className="btn btn-lg btn-white">
              Partner With Us<span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}

