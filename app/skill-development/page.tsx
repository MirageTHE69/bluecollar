import type { Metadata } from "next";
import Link from "next/link";
import EnquiryForm from "@/components/landing/EnquiryForm";
import MarketingPage, { PageHero, SectionHead, StatusTag, Ticks, delay } from "@/components/landing/MarketingPage";
import { PHOTOS } from "@/lib/photos";
import { FUTURE_COURSES, ROUTES } from "@/lib/landing-data";
import { COURSE_FAMILIES, COURSE_PAGE_ITEMS, INSTITUTE_BENEFITS } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Skill Development",
  description: "Practical, technology-oriented training connected to real jobs: industrial trades, CNC, PLC, EV, solar, logistics and more.",
};

export default function SkillDevelopmentPage() {
  return (
    <MarketingPage>
      <PageHero
        image={PHOTOS.technician}
        eyebrow="SKILL DEVELOPMENT & TRAINING"
        title="Skills that build careers."
        accent="Training that connects to industry."
        lede={
          <p>
            Bluecoller brings practical, technology-oriented training closer to workers through its own and
            partner-operated skill development centres, built around the roles employers are hiring for.
          </p>
        }
      >
        <a href="#interest" className="btn btn-lg btn-primary">
          Register interest<span aria-hidden="true">→</span>
        </a>
        <Link href={ROUTES.institutions} className="btn btn-lg btn-ink">
          Partner your institute<span aria-hidden="true">→</span>
        </Link>
      </PageHero>

      {/* Course families */}
      <section id="courses" className="section-tail">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead eyebrow="COURSE CATEGORIES" title="Nine course families, from basic trades to future technology." />
          <div className="family-grid">
            {COURSE_FAMILIES.map((f, i) => (
              <div key={f.t} className="family" data-reveal="up" style={delay((i % 3) * 70)}>
                <span className="why-n">{String(i + 1).padStart(2, "0")}</span>
                <div className="item-title">{f.t}</div>
                <div className="item-desc">{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Future tech */}
      <section className="band section">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 24 }}>
            <SectionHead
              eyebrow="FUTURE TECHNOLOGIES"
              title="Learn today. Work tomorrow."
              lede="Every course is labelled honestly. We don't imply a centre has a facility until it actually does."
            />
            <div data-reveal="up" className="status-legend">
              <span className="status st-available">Available</span>
              <span className="status st-partner">Partner-delivered</span>
              <span className="status st-upcoming">Upcoming</span>
            </div>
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

      {/* What a course page tells you */}
      <section id="course-page" className="section">
        <div className="wrap two-col">
          <SectionHead
            eyebrow="BEFORE YOU ENROL"
            title="Every course tells you everything up front."
            lede="Each course page lists who it is for, what it costs, what you'll practise on, how you're assessed, who certifies it and which jobs it leads to."
          />
          <ol className="num-list" data-reveal="up">
            {COURSE_PAGE_ITEMS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        </div>
      </section>

      {/* Institutes */}
      <section className="section-tail">
        <div className="wrap emp-panel">
          <div className="stack" style={{ gap: 20 }}>
            <div className="eyebrow">TRAINING INSTITUTE PARTNERSHIPS</div>
            <h2 className="h2">Bring your institute into the Bluecoller network.</h2>
            <p className="body-lg">
              ITIs, polytechnics, vocational training institutes, private academies and colleges can partner with
              Bluecoller and connect their students to employers.
            </p>
            <div className="btn-row" style={{ paddingTop: 8 }}>
              <Link href={ROUTES.institutions} className="btn btn-lg btn-primary">
                Become a training partner<span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div className="stack" style={{ gap: 14 }}>
            <div className="mono-label">PARTNER INSTITUTES GET</div>
            <Ticks items={INSTITUTE_BENEFITS} />
          </div>
        </div>
      </section>

      {/* Interest form */}
      <section id="interest" className="band section">
        <div className="wrap two-col">
          <SectionHead
            eyebrow="REGISTER INTEREST"
            title="Tell us what you want to learn."
            lede="We'll contact you when a batch opens near you, with the fee, provider, duration and centre location. Fees and refund terms are always shown before you pay. Completing a course does not guarantee a job, and a Bluecoller certificate is not a government-recognised qualification unless the course page says so."
          />
          <div className="form-card" data-reveal="up">
            <EnquiryForm kind="training" />
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}
