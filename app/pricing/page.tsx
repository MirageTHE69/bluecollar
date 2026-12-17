import type { Metadata } from "next";
import Link from "next/link";
import MarketingPage, { PageHero, SectionHead, Ticks, delay } from "@/components/landing/MarketingPage";
import { PHOTOS } from "@/lib/photos";
import { ROUTES } from "@/lib/landing-data";
import { CREDITS, EMPLOYER_PLANS, PARTNER_PLANS, PAY_PER_HIRE, VERIFICATION_FEES } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Bluecoller is free for workers. Simple employer plans from ₹900 + GST, pay-per-hire options and Bluecoller Verified checks.",
};

function Table({ head, tag, rows }: { head: string; tag?: string; rows: [string, string][] }) {
  return (
    <div className="data-table" data-reveal="up">
      <div className="data-head">
        <span>{head}</span>
        {tag && <span className="tag-draft">{tag}</span>}
      </div>
      {rows.map(([k, v]) => (
        <div key={k} className="data-row">
          <span className="data-k">{k}</span>
          <span className="data-v">{v}</span>
        </div>
      ))}
    </div>
  );
}

export default function PricingPage() {
  return (
    <MarketingPage>
      <PageHero
        image={PHOTOS.warehouse}
        eyebrow="PRICING"
        title="Free for workers."
        accent="Simple plans for employers."
        lede={
          <p>
            Workers never pay to register, build a profile or apply. Employers start free with their first job posting
            and upgrade only when they need more reach.
          </p>
        }
      >
        <Link href={ROUTES.hire} className="btn btn-lg btn-primary">
          Post your first job free<span aria-hidden="true">→</span>
        </Link>
        <Link href={ROUTES.findWork} className="btn btn-lg btn-ink">
          Create my work profile<span aria-hidden="true">→</span>
        </Link>
      </PageHero>

      {/* Workers */}
      <section className="section-tail">
        <div className="wrap emp-panel">
          <div className="stack" style={{ gap: 16 }}>
            <div className="eyebrow">FOR WORKERS</div>
            <h2 className="h2">₹0. Forever.</h2>
            <p className="body-lg">Register free. No CV needed. Your Workforce Passport belongs to you.</p>
          </div>
          <Ticks
            items={[
              "Free registration and work profile",
              "Free job alerts and applications",
              "Free mobile verification",
              "Optional paid checks only if you choose them",
            ]}
          />
        </div>
      </section>

      {/* Employer plans */}
      <section id="plans" className="section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <SectionHead
            eyebrow="EMPLOYER PLANS"
            title="Start free. Upgrade when you hire more."
            lede="Introductory launch prices. Prices are shown before GST, with the amount including GST below."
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
                <ul className="plan-items">
                  {p.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
                <Link href={p.t === "Enterprise" ? ROUTES.contact : ROUTES.hire} className={`btn btn-lg ${p.popular ? "btn-primary" : "btn-outline"}`}>
                  {p.t === "Enterprise" ? "Talk to us" : p.t === "Free" ? "Start free" : "Choose plan"}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Credits and pay per hire */}
      <section className="band section">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 24 }}>
            <SectionHead
              eyebrow="BLUECOLLER CREDITS"
              title="Pay only for the contacts you unlock."
              lede="Credits come with every paid plan and can be topped up any time."
            />
            <Table head="How credits are used" rows={CREDITS} />
          </div>
          <div className="stack" style={{ gap: 24 }}>
            <SectionHead
              eyebrow="PAY PER HIRE"
              title="Prefer no subscription?"
              lede="Pay a one-time fee only when a worker joins. The exact amount is shown before you confirm."
            />
            <Table head="Per confirmed hire" tag="+ GST" rows={PAY_PER_HIRE} />
          </div>
        </div>
      </section>

      {/* Partners */}
      <section className="section">
        <div className="wrap stack" style={{ gap: 48 }}>
          <SectionHead eyebrow="FOR PARTNERS" title="Plans for agencies, contractors and training providers." />
          <div className="label-grid">
            {PARTNER_PLANS.map((p, i) => (
              <div key={p.t} className="label-card" data-reveal="up" style={delay(i * 70)}>
                <div className="item-title">{p.t}</div>
                <div className="plan-per">{p.price}</div>
                <div className="item-desc">{p.d}</div>
              </div>
            ))}
          </div>
          <div data-reveal="up">
            <Link href={ROUTES.institutions} className="btn btn-lg btn-outline">
              Become a partner<span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Verification fees */}
      <section className="band section">
        <div className="wrap two-col">
          <SectionHead
            eyebrow="BLUECOLLER VERIFIED"
            title="Optional checks, priced openly."
            lede="Mobile verification is always free. Other checks are optional and shown on the profile one by one."
          />
          <Table head="Check" tag="+ GST" rows={VERIFICATION_FEES} />
        </div>
      </section>
    </MarketingPage>
  );
}
