import Link from "next/link";
import { logOut } from "@/app/actions/auth";
import Logo from "@/components/Logo";

type NavItem = { href: string; label: string };

/** Shared frame for the worker, employer and admin areas. */
export default function AppShell({
  home,
  area,
  nav,
  logOutLabel = "Log out",
  children,
}: {
  home: string;
  area: string;
  nav: NavItem[];
  logOutLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="app-shell">
      <header className="app-bar">
        <div className="app-bar-inner">
          <Link href={home} aria-label="BlueCollar home" className="logo-link">
            <Logo size={26} />
          </Link>
          <span className="mono-label app-area">{area}</span>
          <nav className="app-nav" aria-label={area}>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="nav-link">
                {n.label}
              </Link>
            ))}
            <form action={logOut}>
              <button className="nav-link link-btn">{logOutLabel}</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  );
}
