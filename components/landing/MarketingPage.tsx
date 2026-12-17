import type { CSSProperties, ReactNode } from "react";
import LandingMotion from "@/components/landing/LandingMotion";
import SiteFooter from "@/components/landing/SiteFooter";
import SiteNav from "@/components/landing/SiteNav";
import type { SitePhoto } from "@/lib/photos";

/** Stagger delay for a [data-reveal] element. */
export const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;
/** Extra delay before a [data-draw] stroke starts drawing. */
export const draw = (ms: number) => ({ "--draw": `${ms}ms` }) as CSSProperties;

/** A site photo, cropped to its frame. `eager` for above-the-fold images. */
export function Photo({
  photo,
  className = "",
  eager = false,
  caption,
}: {
  photo: SitePhoto;
  className?: string;
  eager?: boolean;
  caption?: ReactNode;
}) {
  return (
    <figure className={`photo ${className}`}>
      {/* Pre-optimised WebP in /public; plain img keeps static export simple. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        alt={photo.alt}
        width={photo.w}
        height={photo.h}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** Nav, scroll motion and footer around a marketing page. */
export default function MarketingPage({ children }: { children: ReactNode }) {
  return (
    <>
      <LandingMotion />
      <SiteNav />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}

/** The header of an inner page: eyebrow, headline, lede and optional actions or aside. */
export function PageHero({
  eyebrow,
  title,
  accent,
  lede,
  children,
  aside,
  image,
}: {
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  lede: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  image?: SitePhoto;
}) {
  if (image && !aside) aside = <Photo photo={image} className="hero-photo" eager />;
  return (
    <header id="top" className="hero hero-sub">
      <div className="hero-blobs" data-parallax>
        <div className="blob blob-1" />
        <div className="blob blob-2" />
      </div>
      <div className="hero-grid" />
      <div className={`wrap ${aside ? "hero-inner" : "hero-sub-inner"}`}>
        <div className="hero-copy">
          <div data-reveal="up" className="eyebrow hero-kicker">
            <span className="dot" />
            {eyebrow}
          </div>
          <h1>
            <span data-reveal="up" style={delay(80)}>{title}</span>
            {accent && (
              <span data-reveal="up" style={delay(180)} className="accent">
                {accent}
              </span>
            )}
          </h1>
          <div data-reveal="up" style={delay(300)} className="hero-lede">
            {lede}
          </div>
          {children && (
            <div data-reveal="up" style={delay(420)} className="btn-row">
              {children}
            </div>
          )}
        </div>
        {aside && (
          <div data-reveal="up" style={delay(500)}>
            {aside}
          </div>
        )}
      </div>
    </header>
  );
}

/** A section heading: mono eyebrow, display headline and optional lede. */
export function SectionHead({
  eyebrow,
  title,
  lede,
  max = 720,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  max?: number;
}) {
  return (
    <div data-reveal="up" className="section-head" style={{ maxWidth: max }}>
      <div className="eyebrow">{eyebrow}</div>
      <h2 className="h2">{title}</h2>
      {lede && <p className="body-lg">{lede}</p>}
    </div>
  );
}

/** A tick list. */
export function Ticks({ items }: { items: string[] }) {
  return (
    <div className="ticks">
      {items.map((t) => (
        <div key={t} className="tick">
          <span>✓</span>
          {t}
        </div>
      ))}
    </div>
  );
}

/** Line icon on a 24px grid. */
export function Icon({ d, size = 28 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Course status: available, partner-delivered or upcoming. Never implies a facility that doesn't exist yet. */
export function StatusTag({ status }: { status: string }) {
  const cls = status === "Available" ? "st-available" : status === "Partner-delivered" ? "st-partner" : "st-upcoming";
  return <span className={`status ${cls}`}>{status}</span>;
}
