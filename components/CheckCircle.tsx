export default function CheckCircle({ size = 22, stroke = 1.8, check = 2.2 }: { size?: number; stroke?: number; check?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="13" cy="13" r="11.5" fill="none" stroke="#2A3FD1" strokeWidth={stroke} />
      <path d="M8 13.5l3.5 3.5 6.5-7.5" fill="none" stroke="#2A3FD1" strokeWidth={check} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
