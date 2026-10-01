// Creates demo accounts for every role, with data in each state, so the
// product can be walked through. Safe to re-run: it stops if they exist.
// Remove them with supabase/cleanup-test-data.sql.
//
// Run with: npm run demo:seed
import { createClient } from "@supabase/supabase-js";
import { nodeClientOptions } from "../lib/supabase/node-options";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) throw new Error("Supabase keys must be set in .env.local");

export const DEMO_PASSWORD = "Demo@2026";
const auth = { persistSession: false, autoRefreshToken: false };
const svc = createClient(url, serviceKey, { ...nodeClientOptions, auth });

/** Unwraps a Supabase response, stopping the script with a clear message on any error. */
const must = <R extends { data: unknown; error: { message: string } | null }>(result: R, what: string): R["data"] => {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  return result.data;
};

async function account(email: string, role: "worker" | "employer", phone: string) {
  const { user } = must(await svc.auth.admin.createUser({ email, password: DEMO_PASSWORD, email_confirm: true }), `create ${email}`);
  must(await svc.from("profiles").insert({ id: user!.id, role, phone }), `profile ${email}`);
  return user!.id;
}

async function roleIds(names: string[]) {
  const rows = must(await svc.from("roles").select("id, name").in("name", names), "roles") as { id: number; name: string }[];
  return names.map((n) => rows.find((r) => r.name === n)!.id);
}

async function worker(
  email: string,
  phone: string,
  details: { full_name: string; city: string; experience: string; verified: boolean },
  skills: string[],
) {
  const id = await account(email, "worker", phone);
  const { verified, ...row } = details;
  must(
    await svc.from("workers").insert({
      id,
      ...row,
      ...(verified ? { id_check: "passed", skill_check: "passed", reference_check: "passed", status: "approved" } : {}),
    }),
    `worker ${email}`,
  );
  must(await svc.from("worker_roles").insert((await roleIds(skills)).map((role_id) => ({ worker_id: id, role_id }))), "worker roles");
  return id;
}

async function main() {
  const { data: existing } = await svc.auth.admin.listUsers({ page: 1, perPage: 500 });
  if (existing?.users.some((u) => u.email === "demo-employer@example.com")) {
    console.log("Demo accounts already exist. Run supabase/cleanup-test-data.sql first to recreate them.");
    return;
  }

  // ── Workers: two verified, one waiting for the admin ──
  const ramesh = await worker(
    "demo-worker@example.com",
    "+919000000001",
    { full_name: "Ramesh Parmar", city: "Vadodara", experience: "3_plus", verified: true },
    ["Forklift operator", "Picker / packer"],
  );
  const suresh = await worker(
    "demo-worker2@example.com",
    "+919000000002",
    { full_name: "Suresh Solanki", city: "Ahmedabad", experience: "1_3", verified: true },
    ["Forklift operator", "Light vehicle driver"],
  );
  const kiran = await worker(
    "demo-newworker@example.com",
    "+919000000003",
    { full_name: "Kiran Vasava", city: "Vadodara", experience: "fresher", verified: false },
    ["Loader / unloader", "Picker / packer"],
  );
  // A stand-in licence image so the admin has a document to open.
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
  must(await svc.storage.from("worker-documents").upload(`${kiran}/licence.png`, png, { contentType: "image/png" }), "upload document");
  must(await svc.from("worker_documents").insert({ worker_id: kiran, kind: "id_proof", storage_path: `${kiran}/licence.png` }), "document row");

  // ── Employers: one approved and active, one waiting for the admin ──
  const shree = await account("demo-employer@example.com", "employer", "+919000000004");
  must(
    await svc.from("employers").insert({
      id: shree,
      company_name: "Shree Logistics",
      contact_person: "Nita Shah",
      email: "demo-employer@example.com",
      company_type: "Logistics",
      gst_pan: "ABCDE1234F",
      city: "Vadodara",
      status: "approved",
    }),
    "employer",
  );
  const patel = await account("demo-newemployer@example.com", "employer", "+919000000005");
  must(
    await svc.from("employers").insert({
      id: patel,
      company_name: "Patel Transport",
      contact_person: "Amit Patel",
      email: "demo-newemployer@example.com",
      company_type: "Contractor",
      city: "Ahmedabad",
      initial_need: { roles: ["Driver (LMV)", "Warehouse helper"], urgency: "Immediate", quantity: 5 },
    }),
    "new employer",
  );

  // ── Two jobs, with applications ──
  const [forklift, picker] = await roleIds(["Forklift operator", "Picker / packer"]);
  const jobs = must(
    await svc
      .from("jobs")
      .insert([
        { employer_id: shree, role_id: forklift, quantity: 3, duration_months: 6, urgency: "this_week", city: "Vadodara", wage_min: 18000, wage_max: 22000, description: "Day shift, 8am to 5pm. Reach truck experience helps." },
        { employer_id: shree, role_id: picker, quantity: 5, urgency: "flexible", city: "Vadodara", wage_min: 14000, wage_max: 16000, description: "Rotating shifts at the Makarpura warehouse." },
      ])
      .select("id"),
    "jobs",
  ) as { id: string }[];
  const applications = must(
    await svc
      .from("applications")
      .insert([
        { job_id: jobs[0].id, worker_id: ramesh },
        { job_id: jobs[0].id, worker_id: suresh },
      ])
      .select("id, worker_id"),
    "applications",
  ) as { id: string; worker_id: string }[];

  // ── Wallet: one confirmed top-up, one unlock, one payment waiting for the admin ──
  must(await svc.rpc("record_payment", { p_employer: shree, p_amount_paise: 99900, p_method: "upi", p_utr: "DEMO000001", p_paid_on: new Date().toISOString().slice(0, 10) }), "top-up");

  const asEmployer = createClient(url!, anonKey!, { ...nodeClientOptions, auth });
  must(await asEmployer.auth.signInWithPassword({ email: "demo-employer@example.com", password: DEMO_PASSWORD }), "employer sign-in");
  must(await asEmployer.rpc("unlock_candidate", { p_application: applications.find((a) => a.worker_id === ramesh)!.id }), "unlock");

  must(
    await svc.from("payment_claims").insert({ employer_id: shree, submitted_by: shree, amount_paise: 249900, method: "bank_transfer", utr: "DEMO000002", paid_on: new Date().toISOString().slice(0, 10) }),
    "pending claim",
  );

  const balance = must(await svc.rpc("wallet_balance", { p_employer: shree }), "balance");
  console.log(`Demo accounts created. Password for all: ${DEMO_PASSWORD}`);
  console.log(`Shree Logistics wallet balance: ₹${(Number(balance) / 100).toFixed(2)}`);
}

main()
  .then(() => process.exit(0))
  .catch((e: Error) => {
    console.error(e.message);
    process.exit(1);
  });
