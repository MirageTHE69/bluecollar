"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavIcon =
  | "home"
  | "dashboard"
  | "jobs"
  | "applied"
  | "wallet"
  | "workers"
  | "employers"
  | "agency"
  | "payments"
  | "messages"
  | "settings";

export type NavItem = { href: string; label: string; icon: NavIcon; badge?: number };

/** Line icons, drawn on a 24px grid to match the landing page's icon style. */
const ICONS: Record<NavIcon | "logout", string> = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  dashboard: "M4 4h7v7H4z M13 4h7v4h-7z M13 11h7v9h-7z M4 14h7v6H4z",
  jobs: "M3 8h18v11H3z M8 8V5h8v3 M3 13h18",
  applied: "M6 4h12v17H6z M9 4V3h6v1 M9 13l2 2 4-4",
  wallet: "M3 7h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3z M3 7V5h13v2 M16 13h2",
  workers: "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.5a3.5 3.5 0 0 1 0 6.5 M18 14.5a6 6 0 0 1 3.5 5.5",
  employers: "M4 21V4h10v17 M14 9h6v12 M2 21h20 M7.5 8h3 M7.5 12h3 M7.5 16h3",
  agency: "M3 8h7V4H3z M14 8h7V4h-7z M8.5 20h7v-4h-7z M6.5 8v4h11V8 M12 12v4",
  payments: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M9 8h6 M9 11h6 M9 8c4 0 4 6 0 6l4 4",
  messages: "M3 6h18v12H3z M3 7l9 6 9-6",
  settings: "M4 7h10 M18 7h2 M4 17h2 M10 17h10 M16 5v4 M8 15v4",
  logout: "M10 4H5v16h5 M14 8l4 4-4 4 M18 12H9",
};

export function Icon({ name }: { name: NavIcon | "logout" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="side-icon">
      <path d={ICONS[name]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Sidebar links. The area's home link is active only on an exact match. */
export default function SideNav({ home, items, label }: { home: string; items: NavItem[]; label: string }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === home ? pathname === home : pathname === href || pathname.startsWith(href + "/"));

  return (
    <nav className="side-nav" aria-label={label}>
      {items.map((item) => {
        const active = isActive(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`side-link${active ? " is-active" : ""}`}>
            <Icon name={item.icon} />
            <span className="side-label">{item.label}</span>
            {item.badge ? (
              <span className="side-badge" aria-label={`${item.badge} waiting`}>
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
