import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { createDb, user } from "./db";

/** The pre-launch cleanup script must remove test accounts completely and leave real ones alone. */
it("cleanup-test-data.sql removes test accounts and their money trail, and nothing else", async () => {
  const t = await createDb();
  const mk = async (email: string, role: string) => {
    const [{ id }] = await t.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email]);
    await t.query("insert into profiles (id, role) values ($1, $2)", [id, role]);
    return id;
  };
  const admin = await mk("owner@real.com", "admin");
  const realEmployer = await mk("real@company.com", "employer");
  const testEmployer = await mk("e2e-employer-1@example.com", "employer");
  const testWorker = await mk("e2e-worker-1@example.com", "worker");

  await t.query(
    `insert into employers (id, company_name, contact_person, city, status)
     values ($1, 'Real Co', 'R', 'Vadodara', 'approved'), ($2, 'E2E Co', 'T', 'Vadodara', 'approved')`,
    [realEmployer, testEmployer],
  );
  await t.query(
    "insert into workers (id, full_name, city, experience, status, id_check, skill_check) values ($1, 'E2E W', 'Vadodara', '1_3', 'approved', 'passed', 'passed')",
    [testWorker],
  );
  const [{ id: roleId }] = await t.query<{ id: number }>("select id from roles where name = 'Forklift operator'");

  // Both employers top up; the test employer also posts a job and unlocks the test worker.
  for (const [who, utr] of [[realEmployer, "REAL-1"], [testEmployer, "TEST-1"]] as const) {
    await t.as(user(admin), (q) => q("select record_payment($1, 99900, 'upi', $2, current_date)", [who, utr]));
  }
  const [{ id: job }] = await t.query<{ id: string }>("insert into jobs (employer_id, role_id, quantity, city) values ($1, $2, 1, 'Vadodara') returning id", [testEmployer, roleId]);
  const [{ id: app }] = await t.query<{ id: string }>("insert into applications (job_id, worker_id) values ($1, $2) returning id", [job, testWorker]);
  await t.as(user(testEmployer), (q) => q("select unlock_candidate($1)", [app]));

  await t.db.exec(readFileSync(join(__dirname, "..", "supabase", "cleanup-test-data.sql"), "utf8"));

  const [left] = await t.query(
    `select (select count(*)::int from auth.users) as users,
            (select count(*)::int from employers) as employers,
            (select count(*)::int from workers) as workers,
            (select count(*)::int from jobs) as jobs,
            (select count(*)::int from unlocks) as unlocks,
            (select count(*)::int from invoices) as invoices,
            (select count(*)::int from payment_claims) as claims,
            (select count(*)::int from wallet_ledger) as ledger,
            (select count(*)::int from audit_log) as audit,
            (select wallet_balance($1))::int as real_balance`,
    [realEmployer],
  );
  // What remains is exactly the real employer's top-up: claim, top-up + bonus entries, one audit row.
  expect(left).toEqual({ users: 2, employers: 1, workers: 0, jobs: 0, unlocks: 0, invoices: 0, claims: 1, ledger: 2, audit: 1, real_balance: 120000 });

  // The append-only guard is back on afterwards.
  await expect(t.query("delete from wallet_ledger")).rejects.toThrow("APPEND_ONLY");
  await expect(t.query("update audit_log set action = 'x'")).rejects.toThrow("APPEND_ONLY");
});
