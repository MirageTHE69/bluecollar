import type { Metadata } from "next";
import EnquiryForm from "@/components/landing/EnquiryForm";
import MarketingPage, { PageHero, SectionHead, Ticks, delay } from "@/components/landing/MarketingPage";
import { INSTITUTE_BENEFITS, INSTITUTION_SERVICES, PARTNER_TYPES } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "For Institutions & Partners",
  description: "Colleges, ITIs, training institutes, employers and CSR partners: placements, internships, assessments and sponsored skill programmes.",
};

export default function InstitutionsPage() {
  return (
    <MarketingPage>
      <PageHero
        eyebrow="FOR COLLEGES, ITIs & TRAINING INSTITUTIONS"
        title="Connecting academic learning"
        accent="with real workplace opportunities."
        lede={
          <p>
            ITIs, polytechnics, engineering and food technology colleges, vocational institutes and private academies
            use BlueCollar to place students, run internships and add industry-oriented courses.
          </p>
        }
      >
        <a href="#apply" className="btn btn-lg btn-primary">
          Partner with us<span aria-hidden="true">→</span>
        </a>
        <a href="#partners" className="btn btn-lg btn-ink">
          Who can partner
        </a>
      </PageHero>

      <section className="section-tail">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead eyebrow="SERVICES FOR INSTITUTIONS" title="Placements, internships and tracking in one place." />
          <div className="why-grid">
            {INSTITUTION_SERVICES.map((s, i) => (
              <div key={s.t} className="why-item" data-reveal="up" style={delay((i % 4) * 60)}>
                <span className="why-n">{String(i + 1).padStart(2, "0")}</span>
                <div className="item-title">{s.t}</div>
                <div className="item-desc">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="training" className="band section">
        <div className="wrap emp-panel">
          <div className="stack" style={{ gap: 20 }}>
            <div className="eyebrow">TRAINING INSTITUTE PARTNERSHIP</div>
            <h2 className="h2">Bring your institute into the BlueCollar network.</h2>
            <p className="body-lg">
              Partner institutes give BlueCollar reach where we don&apos;t have our own centres, and give their students
              a direct line to employers.
            </p>
          </div>
          <div className="stack" style={{ gap: 14 }}>
            <div className="mono-label">PARTNER FOR</div>
            <Ticks items={INSTITUTE_BENEFITS} />
          </div>
        </div>
      </section>

      <section id="partners" className="section">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead eyebrow="PARTNER NETWORK" title="Six kinds of partners, one workforce ecosystem." />
          <div className="family-grid">
            {PARTNER_TYPES.map((p, i) => (
              <div key={p.t} className="family" data-reveal="up" style={delay((i % 3) * 70)}>
                <div className="item-title">{p.t}</div>
                <div className="item-desc">{p.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="apply" className="band section">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead
            eyebrow="PARTNERSHIP ENQUIRY"
            title="Start a partnership conversation."
            lede="Tell us about your institution or organisation. We'll be in touch to understand your students, courses and goals."
          />
          <div className="form-card form-card-wide" data-reveal="up">
            <EnquiryForm kind="institution" />
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}
