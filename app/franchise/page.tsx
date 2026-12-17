import type { Metadata } from "next";
import EnquiryForm from "@/components/landing/EnquiryForm";
import MarketingPage, { Icon, PageHero, SectionHead, Ticks, delay } from "@/components/landing/MarketingPage";
import { PHOTOS } from "@/lib/photos";
import { FRANCHISE_FORMATS } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Franchise & Skill Centres",
  description: "Build a skill development centre and become a Bluecoller franchise partner. Three centre formats for different investment levels.",
};

export default function FranchisePage() {
  return (
    <MarketingPage>
      <PageHero
        image={PHOTOS.acTrainingLab}
        eyebrow="FRANCHISE PARTNERSHIP"
        title="Build a skill development centre."
        accent="Become a Bluecoller franchise partner."
        lede={
          <p>
            Join Bluecoller&apos;s growing network of workforce development centres and help prepare India&apos;s next
            generation of skilled workers. Choose a centre format based on your investment capacity, location and local
            industry demand.
          </p>
        }
      >
        <a href="#apply" className="btn btn-lg btn-primary">
          Apply for franchise<span aria-hidden="true">→</span>
        </a>
        <a href="#formats" className="btn btn-lg btn-ink">
          Compare centre formats
        </a>
      </PageHero>

      <section id="formats" className="section-tail">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead eyebrow="CENTRE MODELS" title="Three formats, one network." />
          <div className="format-grid">
            {FRANCHISE_FORMATS.map((f, i) => (
              <div key={f.t} className="format-card" data-reveal="up" style={delay(i * 90)}>
                <span className="aud-icon">
                  <Icon d={f.icon} size={26} />
                </span>
                <div className="item-title" style={{ fontSize: 24 }}>
                  {f.t}
                </div>
                <div className="format-invest">
                  <span className="mono-label">INDICATIVE INVESTMENT</span>
                  <span className="format-amt">{f.invest}</span>
                </div>
                <div className="item-desc">{f.d}</div>
              </div>
            ))}
          </div>
          <p className="disclaimer" data-reveal="up">
            These are proposed indicative investment bands, subject to site-specific equipment, premises and compliance
            costs. They are not an offer.
          </p>
        </div>
      </section>

      <section className="band section">
        <div className="wrap two-col">
          <SectionHead
            eyebrow="WHAT PARTNERS GET"
            title="A brand, a curriculum and a pipeline to employers."
          />
          <div className="stack" style={{ gap: 24 }} data-reveal="up">
            <Ticks
              items={[
                "Industry-oriented courses and training standards",
                "Practical assessment methodology",
                "Connection to employers hiring through Bluecoller",
                "Listing on the Bluecoller platform for enrolment",
                "Centre, batch and performance tracking",
              ]}
            />
            <div className="notice-box">
              <div className="notice-h">How we&apos;re opening the network</div>
              <p>
                We&apos;re proving pilot centre economics and training delivery standards first. Applications now are
                expressions of interest; franchise agreements are offered once those standards are in place.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="apply" className="section">
        <div className="wrap stack" style={{ gap: 40 }}>
          <SectionHead
            eyebrow="FRANCHISE APPLICATION"
            title="Tell us about you and your location."
            lede="Our partnerships team will call you to discuss formats, premises and local industry demand. The franchise brochure is shared after this first conversation."
          />
          <div className="form-card form-card-wide" data-reveal="up">
            <EnquiryForm kind="franchise" />
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}
