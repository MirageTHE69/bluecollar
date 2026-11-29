"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/Logo";
import { NAV, ROUTES } from "@/lib/landing-data";

export default function SiteNav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on navigation, outside click and Escape.
  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  const close = () => {
    setOpen(null);
    setMobile(false);
  };

  return (
    <nav ref={navRef} className={`site-nav${scrolled || mobile ? " is-scrolled" : ""}`} aria-label="Main">
      <div className="site-nav-inner">
        <Link href={ROUTES.home} aria-label="BlueCollar home" className="logo-link" onClick={close}>
          <Logo size={30} />
        </Link>

        <ul className="nav-links">
          {NAV.map((item) =>
            item.items ? (
              <li
                key={item.label}
                className={`nav-item${open === item.label ? " is-open" : ""}`}
                onMouseEnter={() => setOpen(item.label)}
                onMouseLeave={() => setOpen(null)}
              >
                <button
                  type="button"
                  className="nav-link nav-trigger"
                  aria-expanded={open === item.label}
                  onClick={() => setOpen(open === item.label ? null : item.label)}
                >
                  {item.label}
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
                <div className="nav-menu">
                  <div className="nav-menu-card">
                    {item.items.map((l) => (
                      <Link key={l.href} href={l.href} className="nav-menu-link" onClick={close}>
                        <span className="nav-menu-t">{l.label}</span>
                        {l.desc && <span className="nav-menu-d">{l.desc}</span>}
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            ) : (
              <li key={item.label} className="nav-item">
                <Link href={item.href!} className={`nav-link${pathname === item.href ? " is-current" : ""}`} onClick={close}>
                  {item.label}
                </Link>
              </li>
            ),
          )}
        </ul>

        <div className="nav-actions">
          <Link href={ROUTES.login} className="nav-link nav-login">
            Log in
          </Link>
          <Link href={ROUTES.findWork} className="btn btn-sm btn-outline nav-findwork">
            Find Work
          </Link>
          <Link href={ROUTES.hire} className="btn btn-sm btn-primary">
            Hire Workers
          </Link>
          <button
            type="button"
            className="nav-burger"
            aria-label={mobile ? "Close menu" : "Open menu"}
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
              {mobile ? (
                <path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobile && (
        <div className="nav-mobile">
          {NAV.map((item) =>
            item.items ? (
              <div key={item.label} className="nav-mobile-group">
                <div className="nav-mobile-h">{item.label}</div>
                {item.items.map((l) => (
                  <Link key={l.href} href={l.href} onClick={close}>
                    {l.label}
                  </Link>
                ))}
              </div>
            ) : (
              <div key={item.label} className="nav-mobile-group">
                <Link href={item.href!} onClick={close} className="nav-mobile-h-link">
                  {item.label}
                </Link>
              </div>
            ),
          )}
          <div className="nav-mobile-actions">
            <Link href={ROUTES.findWork} className="btn btn-lg btn-ink" onClick={close}>
              Register as a worker
            </Link>
            <Link href={ROUTES.hire} className="btn btn-lg btn-primary" onClick={close}>
              Register as an employer
            </Link>
            <Link href={ROUTES.login} className="btn btn-lg btn-outline" onClick={close}>
              Log in
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
