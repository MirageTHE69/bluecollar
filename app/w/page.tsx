import AreaHome from "@/components/app/AreaHome";
import { requireRole } from "@/lib/auth/dal";

export default async function WorkerHomePage() {
  const profile = await requireRole("worker");
  return <AreaHome title="Worker area" profile={profile} />;
}
