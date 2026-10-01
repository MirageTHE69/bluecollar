import AreaHome from "@/components/app/AreaHome";
import { requireRole } from "@/lib/auth/dal";

export default async function EmployerHomePage() {
  const profile = await requireRole("employer");
  return <AreaHome title="Employer area" profile={profile} />;
}
