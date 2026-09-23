import type { Metadata } from "next";
import Logo from "@/components/Logo";
import LogoReveal from "./LogoReveal";

export const metadata: Metadata = { title: "Brand" };

const SWATCHES = [
  { name: "Cobalt", hex: "#2A3FD1", use: "Primary, trust" },
  { name: "Cobalt Light", hex: "#8C9AF5", use: "Mark, second fold" },
  { name: "Amber", hex: "#E8912D", use: "Action, urgency only" },
  { name: "Ink", hex: "#15161B", use: "Text, dark grounds" },
  { name: "Ground", hex: "#F5F3EE", use: "Page background" },
  { name: "Line", hex: "#DEDAD1", use: "Borders, rules" },
];

const mono = { fontFamily: "var(--mono)", fontSize: 12, color: "var(--muted)" };

export default function BrandPage() {
  return (
    <div className="stack" style={{ maxWidth: 1200, margin: "0 auto", padding: "56px var(--pad-x) 96px", gap: 88 }}>
      <header className="stack" style={{ gap: 28 }}>
        <div style={{ ...mono, fontSize: 13, letterSpacing: ".04em" }}>BRAND IDENTITY · V1 · SEPT 2026</div>
        <Logo size={96} />
        <p style={{ maxWidth: 680, fontSize: 19, lineHeight: 1.6, margin: 0, textWrap: "pretty", color: "var(--ink-2)" }}>
          The mark is a shirt collar seen from the front. Its two folds form a checkmark, split down the middle: one
          fold is the worker, the other is the employer. They meet at the point of verification. It is built from two
          flat shapes, so it holds up at favicon size, in one colour, and in motion.
        </p>
      </header>

      <section className="stack" style={{ gap: 24 }}>
        <h2 className="brand-h2">Primary lockups</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", gap: 16 }}>
          <div className="brand-tile light"><Logo size={64} /></div>
          <div className="brand-tile" style={{ background: "#2A3FD1" }}><Logo size={64} color="#FFFFFF" accent="#AEB8FF" textColor="#FFFFFF" /></div>
          <div className="brand-tile" style={{ background: "#15161B" }}><Logo size={64} color="#6F80F7" accent="#C3CAFF" textColor="#F5F3EE" /></div>
          <div className="brand-tile light"><Logo size={72} layout="stack" /></div>
          <div className="brand-tile light"><Logo size={64} mono color="#15161B" /></div>
          <div className="brand-tile" style={{ background: "#15161B" }}><Logo size={64} mono color="#FFFFFF" textColor="#FFFFFF" /></div>
        </div>
        <p className="brand-note">
          Two-tone on light and dark grounds; single-colour black and white for print, embroidery, stamps and uniforms.
          Clear space on every side equals the width of one fold.
        </p>
      </section>

      <section className="stack" style={{ gap: 24 }}>
        <h2 className="brand-h2">Icon and small sizes</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-end" }}>
          <div className="brand-icon" style={{ background: "#2A3FD1" }}><Logo size={104} wordmark={false} color="#FFFFFF" accent="#AEB8FF" /></div>
          <div className="brand-icon" style={{ background: "#15161B" }}><Logo size={104} wordmark={false} color="#6F80F7" accent="#C3CAFF" /></div>
          <div className="brand-icon" style={{ background: "#FFFFFF", border: "1px solid var(--line)" }}><Logo size={104} wordmark={false} /></div>
          <div style={{ display: "flex", gap: 20, alignItems: "flex-end", padding: "0 0 8px 16px" }}>
            {[48, 32, 24, 16].map((s) => (
              <div key={s} className="stack" style={{ gap: 8, alignItems: "center" }}>
                <Logo size={s} wordmark={false} mono={s < 32} />
                <span style={mono}>{s}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="brand-note">Below 32px, use the single-colour mark so the gap between folds stays visible.</p>
      </section>

      <section className="stack" style={{ gap: 24 }}>
        <h2 className="brand-h2">Social</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
          <div className="stack" style={{ gap: 10 }}>
            <div style={{ width: 220, height: 220, borderRadius: "50%", background: "#2A3FD1", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Logo size={120} wordmark={false} color="#FFFFFF" accent="#AEB8FF" />
            </div>
            <span style={mono}>Profile avatar · 400×400</span>
          </div>
          <div className="stack" style={{ flex: "1 1 480px", gap: 10, minWidth: 0 }}>
            <div style={{ position: "relative", aspectRatio: "3 / 1", background: "#15161B", borderRadius: 6, overflow: "hidden", display: "flex", alignItems: "center", padding: "0 7%" }}>
              <div style={{ position: "absolute", right: "-8%", top: "-40%", width: "60%", aspectRatio: 1, borderRadius: "50%", background: "#2A3FD1", filter: "blur(60px)", opacity: 0.75 }} />
              <div className="grid-overlay" style={{ backgroundImage: "linear-gradient(#ffffff0d 1px,transparent 1px),linear-gradient(90deg,#ffffff0d 1px,transparent 1px)", backgroundSize: "32px 32px" }} />
              <div className="stack" style={{ position: "relative", gap: 14 }}>
                <Logo size={44} color="#6F80F7" accent="#C3CAFF" textColor="#F5F3EE" />
                <div style={{ fontFamily: "var(--display)", fontSize: "clamp(18px,2.6vw,30px)", fontWeight: 500, letterSpacing: "-.02em", color: "#F5F3EE", lineHeight: 1.15 }}>
                  Verified work. Verified people.
                  <br />
                  No middlemen.
                </div>
              </div>
            </div>
            <span style={mono}>Cover banner · 1500×500 (X, LinkedIn)</span>
          </div>
        </div>
      </section>

      <LogoReveal />

      <section className="stack" style={{ gap: 24 }}>
        <h2 className="brand-h2">Colour</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>
          {SWATCHES.map((s) => (
            <div key={s.hex} className="stack" style={{ gap: 10 }}>
              <div style={{ height: 120, borderRadius: 6, background: s.hex, border: "1px solid var(--line)" }} />
              <div style={{ fontWeight: 600, fontSize: 15 }}>{s.name}</div>
              <div style={mono}>
                {s.hex} · {s.use}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: 40 }}>
        <div className="stack" style={{ gap: 14 }}>
          <div style={mono}>DISPLAY · SPACE GROTESK 500/700</div>
          <div style={{ fontFamily: "var(--display)", fontSize: 56, fontWeight: 500, letterSpacing: "-.035em", lineHeight: 1 }}>
            Built on trust, not markup.
          </div>
        </div>
        <div className="stack" style={{ gap: 14 }}>
          <div style={mono}>BODY · PLUS JAKARTA SANS 400/600</div>
          <p style={{ fontSize: 18, lineHeight: 1.6, margin: 0 }}>
            Every worker profile shows which checks were completed: ID, skill, reference. Employers see the per-hire fee
            before they confirm.
          </p>
          <div style={mono}>LABELS · IBM PLEX MONO 400</div>
        </div>
      </section>
    </div>
  );
}
