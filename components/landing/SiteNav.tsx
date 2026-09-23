"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import { NAV_LINKS, ROUTES } from "@/lib/landing-data";

export default function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`site-nav${scrolled ? " is-scrolled" : ""}`}>
      <div className="site-nav-inner">
        <a href="#top" aria-label="BlueCollar home" className="logo-link">
          <Logo size={30} />
        </a>
        <div className="nav-links">
          {NAV_LINKS.map((l) =>
            l.href.startsWith("#") ? (
              <a key={l.href} href={l.href} className="nav-link">{l.label}</a>
            ) : (
              <Link key={l.href} href={l.href} className="nav-link">{l.label}</Link>
            ),
          )}
        </div>
        <div className="nav-actions">
          <Link href={ROUTES.findWork} className="btn btn-sm btn-outline">Find Work</Link>
          <Link href={ROUTES.hire} className="btn btn-sm btn-primary">Hire Workers</Link>
        </div>
      </div>
    </nav>
  );
}
