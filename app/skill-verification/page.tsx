import type { Metadata } from "next";
import Link from "next/link";
import MarketingPage, { PageHero, SectionHead, delay, draw } from "@/components/landing/MarketingPage";
import { PHOTOS } from "@/lib/photos";
import { PIPELINE, ROUTES } from "@/lib/landing-data";
import { PASSPORT_RECORD, VERIFICATION_LABELS } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Skill Verification & Workforce Passport",
  description: "How Bluecoller verifies workers: six separate verification levels, from mobile OTP to Bluecoller Certified, on a free Workforce Passport.",
};

export default function SkillVerificationPage() {
  return (
    <MarketingPage>
      <PageHero
        image={PHOTOS.welder}
        eyebrow="TRUST & VERIFICATION"
        title="Verification you can read,"
        accent="check by check."
        lede={
          <p>
            Every worker profile shows exactly which checks were completed and which are still pending. Employers see
            the evidence, not a vague badge.
          </p>
        }
      >
        <Link href={ROUTES.findWork} className="btn btn-lg btn-primary">
          Get verified<span aria-hidden="true">→</span>
        </Link>
        <Link href={ROUTES.hire} className="btn btn-lg btn-ink">
          Hire verified workers<span aria-hidden="true">→</span>
        </Link>
      </PageHero>

      {/* Today's process */}
      <section className="dark section">
        <div className="dark-glow" />
        <div className="wrap stack" style={{ position: "relative", gap: 56 }}>
          <div data-reveal="up" className="section-head" style={{ maxWidth: 760 }}>
            <div className="eyebrow">HOW A PROFILE GOES LIVE TODAY</div>
            <h2 className="h2">Four steps before anyone can hire.</h2>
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

      {/* Separate labels */}
      <section className="section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <SectionHead
            eyebrow="SEPARATE VERIFICATION LABELS"
            title="Six verification levels. Each one earned on its own."
            lede="We never show an overall “fully verified” status if only identity has been checked."
          />
          <div className="label-grid">
            {VERIFICATION_LABELS.map((l, i) => (
              <div key={l.t} className="label-card" data-reveal="up" style={delay(i * 70)}>
                <svg width="30" height="30" viewBox="0 0 26 26" aria-hidden="true">
                  <circle cx="13" cy="13" r="11.5" fill="none" stroke="#2A3FD1" strokeWidth="1.5" />
                  <path d="M8 13.5l3.5 3.5 6.5-7.5" fill="none" stroke="#2A3FD1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="item-title">{l.t}</div>
                <div className="item-desc">{l.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workforce Passport */}
      <section id="passport" className="band section">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 24 }}>
            <SectionHead
              eyebrow="THE BLUECOLLER WORKFORCE PASSPORT"
              title="A digital work identity that travels with the worker."
              lede="Every worker gets a free Workforce Passport with a unique Worker ID. It brings trade, experience, skills, verification levels and consented work history into one record the worker owns and can share with employers."
            />
            <div data-reveal="up">
              <span className="status st-available">Free for every worker</span>
            </div>
          </div>
          <div className="data-table" data-reveal="up">
            <div className="data-head">
              <span>Record</span>
              <span className="tag-draft">EXAMPLE</span>
            </div>
            {PASSPORT_RECORD.map(([k, v]) => (
              <div key={k} className="data-row">
                <span className="data-k">{k}</span>
                <span className="data-v">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Consent */}
      <section className="section">
        <div className="wrap two-col">
          <SectionHead eyebrow="CONSENT & DATA" title="Your documents, your consent." />
          <div className="stack" style={{ gap: 16 }} data-reveal="up">
            <p className="body-lg">
              We collect only what's needed to verify and match. ID documents are used for verification and are never
              shown to employers; employers see only that the check passed. Employment history is verified only where
              the worker consents.
            </p>
            <p className="body-lg">
              Personal data is handled in line with India&apos;s Digital Personal Data Protection Act, 2023, with
              role-based access for administrators, employers, workers and partners.
            </p>
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}
