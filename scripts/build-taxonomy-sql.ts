// Regenerates supabase/migrations/0004_taxonomy.sql from the seed JSON.
// Run with: npm run taxonomy
import { readFileSync, writeFileSync } from "node:fs";
import { cleanTaxonomy, taxonomySql } from "../lib/taxonomy";

const raw = JSON.parse(readFileSync("supabase/seed/taxonomy_seed.json", "utf8"));
const roles = cleanTaxonomy(raw);
writeFileSync("supabase/migrations/0004_taxonomy.sql", taxonomySql(roles));
console.log(`Wrote ${roles.length} roles (${roles.filter((r) => r.isLaunch).length} launch roles).`);
