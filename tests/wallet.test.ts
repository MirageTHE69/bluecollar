import { beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_RULES_RUPEES, rupees, withGst } from "../lib/pricing";
import { SERVICE, createDb, user, type TestDb } from "./db";

/** Wallet top-ups and contact unlocks, run against the real migrations. */
let t: TestDb;
const id = {} as Record<"worker" | "worker2" | "employer" | "otherEmployer" | "admin", string>;
let jobId: string;
let appId: string;
let app2Id: string;

const balance = async (employer: string) =>
  Number((await t.query<{ b: string }>("select wallet_balance($1) as b", [employer]))[0].b);
const claim = (who: string, utr: string, paise: number) =>
  t.as(user(who), (q) =>
    q<{ id: string }>(
      `insert into payment_claims (employer_id, submitted_by, amount_paise, method, utr, paid_on)
       values ($1, $1, $2, 'upi', $3, current_date) returning id`,
      [who, paise, utr],
    ),
  );

beforeAll(async () => {
  t = await createDb();
  for (const key of Object.keys({ worker: 0, worker2: 0, employer: 0, otherEmployer: 0, admin: 0 }) as (keyof typeof id)[]) {
    id[key] = await t.createUser(`${key}@example.com`);
  }
  await t.query(
    `insert into profiles (id, role, phone) values
       ($1, 'worker', '+919800000001'), ($2, 'worker', '+919800000002'),
       ($3, 'employer', '+919800000003'), ($4, 'employer', '+919800000004'), ($5, 'admin', null)`,
    [id.worker, id.worker2, id.employer, id.otherEmployer, id.admin],
  );
  await t.query(
    `insert into workers (id, full_name, city, experience, status, id_check, skill_check) values
       ($1, 'Ramesh Parmar', 'Vadodara', '3_plus', 'approved', 'passed', 'passed'),
       ($2, 'Suresh Solanki', 'Vadodara', '1_3', 'approved', 'passed', 'passed')`,
    [id.worker, id.worker2],
  );
  await t.query(
    `insert into employers (id, company_name, contact_person, city, status) values
       ($1, 'Shree Logistics', 'Nita Shah', 'Vadodara', 'approved'),
       ($2, 'Other Movers', 'Amit Patel', 'Ahmedabad', 'approved')`,
    [id.employer, id.otherEmployer],
  );
  // Light vehicle driver is semi-skilled: unlock ₹99 + 18% GST.
  const [{ id: roleId }] = await t.query<{ id: number }>("select id from roles where name = 'Light vehicle driver'");
  await t.query(
    "insert into worker_roles (worker_id, role_id) select $1, id from roles where name in ('Light vehicle driver', 'Forklift operator')",
    [id.worker],
  );
  [{ id: jobId }] = await t.query<{ id: string }>(
    "insert into jobs (employer_id, role_id, quantity, city) values ($1, $2, 2, 'Vadodara') returning id",
    [id.employer, roleId],
  );
  [{ id: appId }] = await t.query<{ id: string }>(
    "insert into applications (job_id, worker_id) values ($1, $2) returning id",
    [jobId, id.worker],
  );
  [{ id: app2Id }] = await t.query<{ id: string }>(
    "insert into applications (job_id, worker_id) values ($1, $2) returning id",
    [jobId, id.worker2],
  );
});

describe("top-ups", () => {
  let claimId: string;

  it("start with an empty wallet", async () => {
    expect(await balance(id.employer)).toBe(0);
  });

  it("only an admin can approve a claim", async () => {
    [{ id: claimId }] = await claim(id.employer, "UTR-A1", 50000);
    for (const who of [id.employer, id.otherEmployer, id.worker]) {
      await expect(t.as(user(who), (q) => q("select approve_payment_claim($1)", [claimId]))).rejects.toThrow("NOT_ADMIN");
    }
    expect(await balance(id.employer)).toBe(0);
  });

  it("approval credits the wallet with exactly the amount paid", async () => {
    await t.as(user(id.admin), (q) => q("select approve_payment_claim($1)", [claimId]));
    expect(await balance(id.employer)).toBe(50000);

    const [row] = await t.query("select status, reviewed_by, ledger_id is not null as linked from payment_claims where id = $1", [claimId]);
    expect(row).toEqual({ status: "approved", reviewed_by: id.admin, linked: true });
  });

  it("the same claim cannot be approved or rejected a second time", async () => {
    await expect(t.as(user(id.admin), (q) => q("select approve_payment_claim($1)", [claimId]))).rejects.toThrow("ALREADY_REVIEWED");
    await expect(t.as(user(id.admin), (q) => q("select reject_payment_claim($1, 'oops')", [claimId]))).rejects.toThrow("ALREADY_REVIEWED");
    expect(await balance(id.employer)).toBe(50000);
  });

  it("a payment that matches a credit pack gets the pack's bonus as a separate entry", async () => {
    const [{ id: packClaim }] = await claim(id.otherEmployer, "UTR-PACK", 99900);
    await t.as(user(id.admin), (q) => q("select approve_payment_claim($1)", [packClaim]));

    const entries = await t.query("select kind, amount_paise::int as amount from wallet_ledger where employer_id = $1 order by id", [id.otherEmployer]);
    expect(entries).toEqual([
      { kind: "topup", amount: 99900 },
      { kind: "bonus", amount: 20100 },
    ]);
    expect(await balance(id.otherEmployer)).toBe(120000);
  });

  it("rejection needs a reason, credits nothing, and frees the bank reference for a corrected claim", async () => {
    const [{ id: bad }] = await claim(id.employer, "UTR-TYPO", 70000);
    await expect(t.as(user(id.admin), (q) => q("select reject_payment_claim($1, '  ')", [bad]))).rejects.toThrow("REASON_REQUIRED");
    await t.as(user(id.admin), (q) => q("select reject_payment_claim($1, 'Amount does not match the bank statement')", [bad]));
    expect(await balance(id.employer)).toBe(50000);

    const [row] = await t.as(user(id.employer), (q) => q("select status, reject_reason from payment_claims where id = $1", [bad]));
    expect(row).toEqual({ status: "rejected", reject_reason: "Amount does not match the bank statement" });
    await expect(claim(id.employer, "utr-typo", 7000)).resolves.toHaveLength(1);
  });

  it("an admin can record a payment directly, but not reuse a bank reference", async () => {
    await t.as(user(id.admin), (q) => q("select record_payment($1, 30000, 'bank_transfer', 'NEFT-77', current_date)", [id.employer]));
    expect(await balance(id.employer)).toBe(80000);

    await expect(
      t.as(user(id.admin), (q) => q("select record_payment($1, 30000, 'bank_transfer', 'neft-77', current_date)", [id.otherEmployer])),
    ).rejects.toThrow("UTR_IN_USE");
    await expect(
      t.as(user(id.employer), (q) => q("select record_payment($1, 99999900, 'upi', 'SELF-1', current_date)", [id.employer])),
    ).rejects.toThrow("NOT_ADMIN");
    expect(await balance(id.employer)).toBe(80000);
  });

  it("logs each approval and rejection under the admin's id", async () => {
    const rows = await t.query("select action, actor from audit_log where entity = 'payment_claims' order by id");
    expect(rows.map((r) => r.action)).toEqual(["approve", "approve", "reject", "approve"]);
    expect(rows.every((r) => r.actor === id.admin)).toBe(true);
  });

  it("keeps balances private", async () => {
    expect(Number((await t.as(user(id.employer), (q) => q<{ b: string }>("select wallet_balance() as b")))[0].b)).toBe(80000);
    await expect(t.as(user(id.otherEmployer), (q) => q("select wallet_balance($1)", [id.employer]))).rejects.toThrow("NOT_ALLOWED");
    await expect(t.as(user(id.admin), (q) => q("select wallet_balance($1)", [id.employer]))).resolves.toBeDefined();
  });
});

describe("contact unlock", () => {
  const price = withGst(rupees(DEFAULT_RULES_RUPEES.semi_skilled.unlock));
  const unlock = (who: string, application: string) => t.as(user(who), (q) => q("select unlock_candidate($1)", [application]));
  const card = async (who: string, application: string) =>
    (await t.as(user(who), (q) => q("select unlocked, full_name, phone, skills from candidate_cards where application_id = $1", [application])))[0];

  it("quotes the same price the fee calculator shows: ₹99 + 18% GST", async () => {
    const [{ role_id }] = await t.query<{ role_id: number }>("select role_id from jobs where id = $1", [jobId]);
    const [quote] = await t.as(user(id.employer), (q) =>
      q("select fee_paise::int as fee, gst_paise::int as gst, total_paise::int as total from unlock_price($1)", [role_id]),
    );
    expect(quote).toEqual({ fee: price.feePaise, gst: price.gstPaise, total: price.totalPaise });
    expect(price.totalPaise).toBe(11682);
  });

  it("shows the candidate's skills but no identity before unlocking", async () => {
    expect(await card(id.employer, appId)).toEqual({
      unlocked: false,
      full_name: null,
      phone: null,
      skills: ["Forklift operator", "Light vehicle driver"],
    });
  });

  it("refuses when the wallet is short, and creates nothing", async () => {
    // otherEmployer has money but does not own this job; give a broke employer their own job.
    const broke = await t.createUser("broke@example.com");
    await t.query("insert into profiles (id, role) values ($1, 'employer')", [broke]);
    await t.query("insert into employers (id, company_name, contact_person, city, status) values ($1, 'Broke Co', 'B', 'Vadodara', 'approved')", [broke]);
    const [{ role_id }] = await t.query<{ role_id: number }>("select role_id from jobs where id = $1", [jobId]);
    const [{ id: brokeJob }] = await t.query<{ id: string }>("insert into jobs (employer_id, role_id, quantity, city) values ($1, $2, 1, 'Vadodara') returning id", [broke, role_id]);
    const [{ id: brokeApp }] = await t.query<{ id: string }>("insert into applications (job_id, worker_id) values ($1, $2) returning id", [brokeJob, id.worker]);

    await expect(unlock(broke, brokeApp)).rejects.toThrow("INSUFFICIENT_BALANCE");
    const [counts] = await t.query(
      `select (select count(*)::int from unlocks where employer_id = $1) as unlocks,
              (select count(*)::int from wallet_ledger where employer_id = $1) as ledger,
              (select count(*)::int from invoices where employer_id = $1) as invoices`,
      [broke],
    );
    expect(counts).toEqual({ unlocks: 0, ledger: 0, invoices: 0 });
  });

  it("only works for the employer who owns the job", async () => {
    await expect(unlock(id.otherEmployer, appId)).rejects.toThrow("NOT_YOUR_APPLICATION");
    await expect(unlock(id.worker, appId)).rejects.toThrow("NOT_YOUR_APPLICATION");
    expect(await balance(id.otherEmployer)).toBe(120000);
  });

  it("charges fee + GST once, reveals the contact, and issues an invoice", async () => {
    const before = await balance(id.employer);
    await unlock(id.employer, appId);

    expect(await balance(id.employer)).toBe(before - price.totalPaise);
    expect(await card(id.employer, appId)).toMatchObject({ unlocked: true, full_name: "Ramesh Parmar", phone: "+919800000001" });

    const [invoice] = await t.as(user(id.employer), (q) =>
      q("select number, fee_paise::int as fee, gst_paise::int as gst, description from invoices"),
    );
    expect(invoice).toMatchObject({ fee: price.feePaise, gst: price.gstPaise });
    expect(invoice.number).toMatch(/^BC-\d{4}-\d{5}$/);
    expect(invoice.description).toContain("facilitation and technology service fee");
  });

  it("does not charge again for the same worker", async () => {
    const before = await balance(id.employer);
    await unlock(id.employer, appId);
    await unlock(id.employer, appId);
    expect(await balance(id.employer)).toBe(before);
    expect(await t.query("select id from unlocks where employer_id = $1", [id.employer])).toHaveLength(1);
  });

  it("leaves other candidates locked", async () => {
    expect(await card(id.employer, app2Id)).toMatchObject({ unlocked: false, full_name: null, phone: null });
  });

  it("refuses a candidate who has withdrawn, without charging", async () => {
    const before = await balance(id.employer);
    await t.as(user(id.worker2), (q) => q("update applications set status = 'withdrawn' where id = $1", [app2Id]));
    await expect(unlock(id.employer, app2Id)).rejects.toThrow("CANDIDATE_NOT_AVAILABLE");
    expect(await balance(id.employer)).toBe(before);
  });

  it("tells the worker who unlocked them, and only then", async () => {
    const mine = (who: string) => t.as(user(who), (q) => q("select contacted, company_name, contact_person, role_name from my_applications order by contacted desc"));
    // This worker applied to two jobs; only the employer who unlocked them is named.
    expect(await mine(id.worker)).toEqual([
      { contacted: true, company_name: "Shree Logistics", contact_person: "Nita Shah", role_name: "Light vehicle driver" },
      { contacted: false, company_name: null, contact_person: null, role_name: "Light vehicle driver" },
    ]);
    expect(await mine(id.worker2)).toEqual([
      { contacted: false, company_name: null, contact_person: null, role_name: "Light vehicle driver" },
    ]);
    expect(await mine(id.employer)).toEqual([]);
  });

  it("keeps the ledger adding up to the balance", async () => {
    const [{ total }] = await t.as(SERVICE, (q) =>
      q<{ total: number }>("select sum(amount_paise)::int as total from wallet_ledger where employer_id = $1", [id.employer]),
    );
    expect(total).toBe(await balance(id.employer));
    expect(total).toBe(80000 - price.totalPaise);
  });
});

describe("configuration", () => {
  it("lets only an admin change payment details and prices", async () => {
    for (const who of [id.employer, id.worker]) {
      await t.as(user(who), (q) => q(`update platform_settings set value = '{"upi_id":"thief@upi"}' where key = 'payment_details'`));
      await t.as(user(who), (q) => q("update pricing_rules set unlock_paise = 0"));
    }
    const [row] = await t.query(
      `select (select value ->> 'upi_id' from platform_settings where key = 'payment_details') as upi,
              (select count(*)::int from pricing_rules where unlock_paise = 0) as free_unlocks`,
    );
    expect(row).toEqual({ upi: "[UPI ID]", free_unlocks: 0 });
  });

  it("records who changed a setting, with the old and new values", async () => {
    await t.as(user(id.admin), (q) =>
      q(`update platform_settings set value = '{"upi_id":"bluecollar@upi"}' where key = 'payment_details'`),
    );
    await t.as(user(id.admin), (q) => q("update pricing_rules set unlock_paise = 12900 where skill_level = 'semi_skilled'"));

    const rows = await t.query(
      `select actor, entity, entity_id, detail -> 'before' as before, detail -> 'after' as after
       from audit_log where action = 'change' order by id`,
    );
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ actor: id.admin, entity: "platform_settings", entity_id: "payment_details" });
    expect((rows[0].before as { value: { upi_id: string } }).value.upi_id).toBe("[UPI ID]");
    expect((rows[0].after as { value: { upi_id: string } }).value.upi_id).toBe("bluecollar@upi");
    expect(rows[1]).toMatchObject({ entity: "pricing_rules", entity_id: "semi_skilled" });
    expect((rows[1].before as { unlock_paise: number }).unlock_paise).toBe(9900);
    expect((rows[1].after as { unlock_paise: number }).unlock_paise).toBe(12900);
  });

  it("charges the new price on the next unlock", async () => {
    const [{ role_id }] = await t.query<{ role_id: number }>("select role_id from jobs where id = $1", [jobId]);
    const [quote] = await t.query("select total_paise::int as total from unlock_price($1)", [role_id]);
    expect(quote.total).toBe(12900 + Math.round(12900 * 0.18));
  });
});
