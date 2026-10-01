export type Tone = "good" | "amber" | "bad" | "muted";

/** Small status label. The text always states the status; colour only reinforces it. */
export default function StatusPill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}
