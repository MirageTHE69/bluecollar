type LogoProps = {
  size?: number;
  color?: string;
  accent?: string;
  textColor?: string;
  mono?: boolean;
  wordmark?: boolean;
  layout?: "row" | "stack";
};

/** The Bluecoller mark: two collar folds that form a checkmark, plus the wordmark. */
export default function Logo({
  size = 40,
  color = "#2A3FD1",
  accent = "#8C9AF5",
  textColor = "#15161B",
  mono = false,
  wordmark = true,
  layout = "row",
}: LogoProps) {
  const stack = layout === "stack";
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: Math.round(size * (stack ? 0.3 : 0.22)),
        flexDirection: stack ? "column" : "row",
        lineHeight: 1,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Bluecoller mark" style={{ display: "block", flexShrink: 0 }}>
        <polygon points="8,33 16,25 29,38 29,53" fill={color} />
        <polygon points="33,38 50,13 58,20 33,53" fill={mono ? color : accent} />
      </svg>
      {wordmark && (
        <span
          style={{
            fontFamily: "var(--display)",
            fontWeight: 700,
            fontSize: Math.round(size * (stack ? 0.6 : 0.72)),
            letterSpacing: "-0.035em",
            color: textColor,
          }}
        >
          Bluecoller
        </span>
      )}
    </div>
  );
}
