import type { Metadata } from "next";
import Link from "next/link";
import EnquiryForm from "@/components/landing/EnquiryForm";
import MarketingPage, { Photo, PageHero, SectionHead, Ticks, delay } from "@/components/landing/MarketingPage";
import { PHOTOS } from "@/lib/photos";
import { ROUTES } from "@/lib/landing-data";
import { JOB_VS_RFQ, RFQ_QUOTE_ITEMS, RFQ_STEPS } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Workforce RFQ",
  description: "Need manpower in bulk? Raise a workforce RFQ and receive proposals from verified recruitment partners and contractors.",
};

export default function WorkforceRfqPage() {
  return (
    <MarketingPage>
      <PageHero
        eyebrow="B2B WORKFORCE PROCUREMENT"
        title="Need manpower in bulk?"
        accent="Raise a Workforce RFQ."
        lede={
          <p>
            Publish your workforce requirement and receive proposals from verified recruitment partners, manpower
            contractors and service providers. From 10 workers to large-scale deployment, Bluecoller helps organise
            your requirement.
          </p>
        }
        aside={
          <div className="hero-stack">
          <Photo photo={PHOTOS.constructionTeam} className="hero-photo" eager />
          <div className="stat-pair">
            <div className="stat">
              <span className="stat-n">10–500+</span>
              <span className="stat-l">Illustrative requirement sizes</span>
            </div>
            <div className="stat">
              <span className="stat-n">Multi-city</span>
              <span className="stat-l">Location-based requirements</span>
            </div>
            <div className="stat">
              <span className="stat-n">Verified</span>
              <span className="stat-l">Companies and partners checked first</span>
            </div>
          </div>
          </div>
        }
      >
        <a href="#post" className="btn btn-lg btn-primary">
          Submit Workforce RFQ<span aria-hidden="true">→</span>
        </a>
        <a href="#partners" className="btn btn-lg btn-ink">
          I&apos;m a contractor<span aria-hidden="true">→</span>
        </a>
      </PageHero>

      {/* Job posting vs RFQ */}
      <section className="compare section">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead
            eyebrow="JOB POSTING OR RFQ?"
            title="A job posting fills a vacancy. An RFQ staffs an operation."
            lede={
              <>
                Hiring one or a few people? <Link href={ROUTES.hire}>Post a requirement</Link> instead.
              </>
            }
          />
          <div className="stack" style={{ gap: 12 }}>
            <div className="cmp-grid cmp-labels">
              <span>JOB POSTING</span>
              <span>WORKFORCE RFQ</span>
            </div>
            {JOB_VS_RFQ.map((r) => (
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
        </div>
      </section>

      {/* Workflow */}
      <section id="how" className="section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <SectionHead eyebrow="RFQ WORKFLOW" title="From requirement to deployment in five steps." />
          <div className="flow">
            {RFQ_STEPS.map((s, i) => (
              <div key={s.n} className="flow-step" data-reveal="up" style={delay(i * 80)}>
                <span className="flow-n">{s.n}</span>
                <div className="item-title">{s.t}</div>
                <div className="item-desc">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What partners quote */}
      <section className="section-tail">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 20 }}>
            <SectionHead
              eyebrow="LIKE-FOR-LIKE QUOTES"
              title="What every partner's quotation covers."
              lede="Quotes follow one structure, so you compare the real cost and terms rather than headline rates."
            />
          </div>
          <div className="stack" style={{ gap: 24 }}>
            <div data-reveal="up">
              <Ticks items={RFQ_QUOTE_ITEMS} />
            </div>
            <div className="notice-box" data-reveal="up">
              <div className="notice-h">Direct recruitment vs contract labour supply</div>
              <p>
                In direct recruitment, the worker joins your payroll. In contract staffing, the contractor is the
                employer, and payroll, labour-law obligations, social-security compliance and deployment terms are set
                out in your contract with them. Only partners that hold the required licences can quote for contract
                labour supply.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* RFQ form */}
      <section id="post" className="band section">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead
            eyebrow="POST A MANPOWER RFQ"
            title="Describe your requirement once."
            lede="Your company is verified before the RFQ is shared with any partner. Nothing is published publicly."
          />
          <div className="form-card form-card-wide" data-reveal="up">
            <EnquiryForm
              kind="rfq"
              note="We confirm every RFQ with you by phone before any partner sees it."
            />
          </div>
        </div>
      </section>

      {/* Partner registration */}
      <section id="partners" className="section">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 20 }}>
            <SectionHead
              eyebrow="CONTRACTOR & AGENCY REGISTRATION"
              title="Supply manpower? Respond to verified RFQs."
              lede="Recruitment agencies, manpower contractors and workforce suppliers can register to receive RFQs that match their industries and locations."
            />
            <div data-reveal="up">
              <Ticks
                items={[
                  "Organisation, licences and compliance checked before activation",
                  "RFQs matched to your industries and cities",
                  "Annual verified-partner subscription",
                ]}
              />
            </div>
          </div>
          <div className="form-card" data-reveal="up">
            <EnquiryForm kind="partner" />
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}
