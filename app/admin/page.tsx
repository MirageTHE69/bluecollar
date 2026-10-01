import AreaHome from "@/components/app/AreaHome";
import { requireRole } from "@/lib/auth/dal";

export default async function AdminHomePage() {
  const profile = await requireRole("admin");
  return <AreaHome title="Admin area" profile={profile} />;
}
