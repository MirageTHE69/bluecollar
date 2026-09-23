"use client";

import { useState, type CSSProperties } from "react";

const anim = (name: string) => ({ "--anim": name }) as CSSProperties;

/** Looping logo reveal: left fold lands, right fold drops in, wordmark slides out. */
export default function LogoReveal() {
  const [k, setK] = useState(0);

  return (
    <section className="stack" style={{ gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 12 }}>
        <h2 className="brand-h2">Motion</h2>
        <button className="replay-btn" onClick={() => setK((n) => n + 1)}>
          Replay
        </button>
      </div>
      <div
        style={{
          position: "relative",
          aspectRatio: "16 / 7",
          background: "var(--ink)",
          borderRadius: 6,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div key={k} style={{ display: "flex", alignItems: "center", gap: 22, transform: "scale(var(--reveal-scale, 1))" }}>
          <svg width="120" height="120" viewBox="0 0 64 64" style={{ overflow: "visible", width: "clamp(48px,10vw,120px)", height: "auto" }}>
            <polygon className="reveal-anim" style={anim("bcL")} points="8,33 16,25 29,38 29,53" fill="#6F80F7" />
            <polygon className="reveal-anim" style={anim("bcR")} points="33,38 50,13 58,20 33,53" fill="#C3CAFF" />
          </svg>
          <div style={{ overflow: "hidden" }}>
            <div
              className="reveal-anim"
              style={{
                ...anim("bcW"),
                fontFamily: "var(--display)",
                fontWeight: 700,
                fontSize: "clamp(34px,7vw,84px)",
                letterSpacing: "-0.035em",
                color: "var(--ground)",
              }}
            >
              BlueCollar
            </div>
          </div>
        </div>
      </div>
      <p className="brand-note" style={{ maxWidth: 720 }}>
        Reveal: the left fold lands, the right fold drops in to complete the check, then the wordmark slides out from
        behind it. 1.6s total, ease-out. For reels, video intros and loading states. The two folds can also move
        independently, e.g. meeting from opposite sides to signal a match.
      </p>
    </section>
  );
}
