import Link from "next/link";
import { Icon, type NavIcon } from "./SideNav";

export default function DashboardTile({ href, icon, label, value, detail }: {
  href: string;
  icon: NavIcon;
  label: string;
  value?: string | number;
  detail?: string;
}) {
  return (
    <Link href={href} className="panel tile dashboard-tile">
      <div className="dashboard-tile-top">
        <span className="dashboard-tile-icon"><Icon name={icon} /></span>
        <span className="dashboard-tile-arrow" aria-hidden="true">→</span>
      </div>
      {value !== undefined && <span className="tile-n">{value}</span>}
      <span className="tile-label">{label}</span>
      {detail && <span className="tile-sub">{detail}</span>}
    </Link>
  );
}
