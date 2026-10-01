import "server-only";

import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type RoleOption = { id: number; name: string };
export type SectorOption = { name: string; roles: RoleOption[] };

/** Roles for the sign-up picker: launch roles first, the rest grouped by sector. */
export async function getRoleOptions(): Promise<{ launch: RoleOption[]; sectors: SectorOption[] }> {
  if (!isSupabaseConfigured) return { launch: [], sectors: [] };

  const supabase = await createClient();
  const { data } = await supabase.from("roles").select("id, name, is_launch, sectors(name)").order("id");

  const launch: RoleOption[] = [];
  const bySector = new Map<string, RoleOption[]>();
  for (const row of data ?? []) {
    const role = { id: row.id as number, name: row.name as string };
    if (row.is_launch) {
      launch.push(role);
      continue;
    }
    // `sectors` is a to-one relation; the client types it loosely.
    const sector = (row.sectors as unknown as { name: string } | null)?.name ?? "Other";
    bySector.set(sector, [...(bySector.get(sector) ?? []), role]);
  }
  return { launch, sectors: [...bySector].map(([name, roles]) => ({ name, roles })) };
}
