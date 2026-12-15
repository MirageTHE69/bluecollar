import Link from "next/link";
import { logOut } from "@/app/actions/auth";
import Logo from "@/components/Logo";
import SideNav, { Icon, type NavItem } from "./SideNav";

/**
 * Shared frame for the worker, employer and admin areas: a sidebar on wide
 * screens, which folds into a top bar with a scrolling row of links on phones.
 */
export default function AppShell({
  home,
  area,
  nav,
  user,
  logOutLabel = "Log out",
  children,
}: {
  home: string;
  area: string;
  nav: NavItem[];
  /** Who is signed in, shown at the foot of the sidebar. */
  user: { name: string; detail?: string | null };
  logOutLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="app-shell">
      <aside className="side">
        <div className="side-top">
          <Link href={home} aria-label="Bluecoller home" className="logo-link">
            <Logo size={26} color="#6F80F7" accent="#C3CAFF" textColor="#F5F3EE" />
          </Link>
          <span className="side-area">{area}</span>
        </div>

        <SideNav home={home} items={nav} label={area} />

        <div className="side-foot">
          <div className="side-user">
            <span className="side-avatar" aria-hidden="true">
              {user.name.trim().charAt(0).toUpperCase() || "?"}
            </span>
            <span className="side-user-text">
              <span className="side-user-name">{user.name}</span>
              {user.detail && <span className="side-user-detail">{user.detail}</span>}
            </span>
          </div>
          <form action={logOut}>
            <button className="side-link logout-btn" aria-label={logOutLabel}>
              <Icon name="logout" />
              <span className="side-label">{logOutLabel}</span>
            </button>
          </form>
        </div>
      </aside>
      <main className="app-main">{children}</main>
    </div>
  );
}
