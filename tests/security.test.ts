import { beforeAll, describe, expect, it } from "vitest";
import { AGENCY_COMPANY_TYPE } from "../lib/agency";
import { ANON, SERVICE, createDb, user, type TestDb } from "./db";

/**
 * Runs the real migrations in an in-process Postgres and checks, as each kind
 * of caller, what the database lets them see and change.
 */
let t: TestDb;
const id = {} as Record<"worker" | "pendingWorker" | "employer" | "otherEmployer" | "pendingEmployer" | "admin", string>;
let jobId: string;
let roleId: number;

beforeAll(async () => {
  t = await createDb();

  id.worker = await t.createUser("+919800000001");
  id.pendingWorker = await t.createUser("+919800000002");
  id.employer = await t.createUser("+919800000003");
  id.otherEmployer = await t.createUser("+919800000004");
  id.pendingEmployer = await t.createUser("+919800000005");
  id.admin = await t.createUser("+919800000006");

  // Seeded as the database owner, which is trusted.
  await t.query(
    `insert into profiles (id, role, phone) values
       ($1, 'worker', '+919800000001'), ($2, 'worker', '+919800000002'),
       ($3, 'employer', '+919800000003'), ($4, 'employer', '+919800000004'),
       ($5, 'employer', '+919800000005'), ($6, 'admin', '+919800000006')`,
    [id.worker, id.pendingWorker, id.employer, id.otherEmployer, id.pendingEmployer, id.admin],
  );
  await t.query(
    `insert into workers (id, full_name, city, experience, status, id_check, skill_check) values
       ($1, 'Ramesh Parmar', 'Vadodara', '3_plus', 'approved', 'passed', 'passed'),
       ($2, 'Suresh Solanki', 'Ahmedabad', 'fresher', 'pending', 'not_started', 'not_started')`,
    [id.worker, id.pendingWorker],
  );
  await t.query(
    `insert into employers (id, company_name, contact_person, city, status) values
       ($1, 'Shree Logistics', 'Nita Shah', 'Vadodara', 'approved'),
       ($2, 'Other Movers', 'Amit Patel', 'Ahmedabad', 'approved'),
       ($3, 'New Co', 'Jay Mehta', 'Ahmedabad', 'pending')`,
    [id.employer, id.otherEmployer, id.pendingEmployer],
  );
  [{ id: roleId }] = await t.query<{ id: number }>("select id from roles where name = 'Light vehicle driver'");
});

describe("migrations", () => {
  it("load the cleaned taxonomy and launch configuration", async () => {
    const [counts] = await t.query(
      `select (select count(*)::int from sectors) as sectors,
              (select count(*)::int from roles) as roles,
              (select count(*)::int from roles where is_launch) as launch,
              (select count(*)::int from roles where subcategory_id is null) as no_subcategory,
              (select count(*)::int from pricing_rules) as rules`,
    );
    expect(counts).toEqual({ sectors: 17, roles: 148, launch: 10, no_subcategory: 59, rules: 5 });
  });

  it("let anyone read the taxonomy, prices and public settings", async () => {
    const rows = await t.as(ANON, (q) =>
      q(`select (select count(*)::int from roles) as roles,
                (select count(*)::int from pricing_rules) as rules,
                (select value ->> 'upi_id' from platform_settings where key = 'payment_details') as upi`),
    );
    expect(rows[0]).toEqual({ roles: 148, rules: 5, upi: "[UPI ID]" });
  });
});

describe("sign-up", () => {
  it("creates a worker or employer profile for the signed-in user, once", async () => {
    const uid = await t.createUser("a@example.com");
    const [first] = await t.as(user(uid), (q) => q("select * from register_profile('worker', '98111 11111', 'hi')"));
    expect(first).toMatchObject({ id: uid, role: "worker", phone: "+919811111111", locale: "hi" });

    const [again] = await t.as(user(uid), (q) => q("select * from register_profile('employer', '9811111112')"));
    expect(again).toMatchObject({ role: "worker", phone: "+919811111111" });
  });

  it("refuses to create an admin", async () => {
    const uid = await t.createUser("b@example.com");
    await expect(t.as(user(uid), (q) => q("select register_profile('admin', '9822222222')"))).rejects.toThrow(
      "ROLE_NOT_ALLOWED",
    );
  });

  it("stores the mobile number in one format, however it is typed", async () => {
    const forms = ["+91 98220 00001", "09822000002", "919822000003", "98220-00004"];
    const stored: unknown[] = [];
    for (const [i, phone] of forms.entries()) {
      const uid = await t.createUser(`fmt${i}@example.com`);
      const [p] = await t.as(user(uid), (q) => q("select phone from register_profile('worker', $1)", [phone]));
      stored.push(p.phone);
    }
    expect(stored).toEqual(["+919822000001", "+919822000002", "+919822000003", "+919822000004"]);
  });

  it("rejects numbers that are not Indian mobile numbers", async () => {
    const uid = await t.createUser("bad@example.com");
    for (const phone of ["12345", "5822000001", "98220000011", "", "abcdefghij"]) {
      await expect(
        t.as(user(uid), (q) => q("select register_profile('worker', $1)", [phone])),
        phone,
      ).rejects.toThrow("INVALID_PHONE");
    }
  });

  it("allows one account per mobile number and blocks changing it later", async () => {
    const uid = await t.createUser("dup@example.com");
    await expect(
      t.as(user(uid), (q) => q("select register_profile('employer', '+919811111111')")),
    ).rejects.toThrow("PHONE_IN_USE");

    await expect(
      t.as(user(id.worker), (q) => q("update profiles set phone = '+919999999999' where id = $1", [id.worker])),
    ).rejects.toThrow("PROTECTED_FIELD");
  });

  it("does not let a user insert a profile directly or change their role", async () => {
    const uid = await t.createUser("+919833333333");
    await expect(
      t.as(user(uid), (q) => q("insert into profiles (id, role) values ($1, 'admin')", [uid])),
    ).rejects.toThrow(/row-level security/);

    await expect(
      t.as(user(id.worker), (q) => q("update profiles set role = 'admin' where id = $1", [id.worker])),
    ).rejects.toThrow("PROTECTED_FIELD");
  });
});

describe("verification status", () => {
  it("forces a self-registered worker to start unverified", async () => {
    const uid = await t.createUser("+919844444444");
    await t.as(user(uid), (q) => q("select register_profile('worker', '9844444444')"));
    const [w] = await t.as(user(uid), (q) =>
      q(
        `insert into workers (id, full_name, city, experience, status, id_check, rating_avg, rating_count)
         values ($1, 'Self Approved', 'Vadodara', '1_3', 'approved', 'passed', 5, 99) returning *`,
        [uid],
      ),
    );
    expect(w).toMatchObject({ status: "pending", id_check: "not_started", rating_avg: null, rating_count: 0 });
  });

  it("stops a worker approving themselves but lets them edit their own details", async () => {
    await expect(
      t.as(user(id.pendingWorker), (q) => q("update workers set status = 'approved' where id = $1", [id.pendingWorker])),
    ).rejects.toThrow("PROTECTED_FIELD");
    await expect(
      t.as(user(id.pendingWorker), (q) => q("update workers set skill_check = 'passed' where id = $1", [id.pendingWorker])),
    ).rejects.toThrow("PROTECTED_FIELD");

    const [w] = await t.as(user(id.pendingWorker), (q) =>
      q("update workers set city = 'Vadodara' where id = $1 returning city, status", [id.pendingWorker]),
    );
    expect(w).toEqual({ city: "Vadodara", status: "pending" });
  });

  it("stops an employer approving themselves", async () => {
    await expect(
      t.as(user(id.pendingEmployer), (q) => q("update employers set status = 'approved' where id = $1", [id.pendingEmployer])),
    ).rejects.toThrow("PROTECTED_FIELD");
  });

  it("requires admin approval before a newly registered staffing agency can post jobs", async () => {
    const uid = await t.createUser("agency@example.com");
    const agency = user(uid);
    await t.as(agency, (q) => q("select register_profile('employer', '9876453210')"));
    const [account] = await t.as(agency, (q) =>
      q(
        "insert into employers (id, company_name, contact_person, city, company_type) values ($1, 'Staffing Test', 'Contact', 'Vadodara', $2) returning company_type, status",
        [uid, AGENCY_COMPANY_TYPE],
      ),
    );
    expect(account).toEqual({ company_type: AGENCY_COMPANY_TYPE, status: "pending" });
    const postJob = () => t.as(agency, (q) =>
      q("insert into jobs (employer_id, role_id, quantity, city, status) values ($1, $2, 1, 'Vadodara', 'closed') returning employer_id", [uid, roleId]),
    );
    await expect(postJob()).rejects.toThrow(/row-level security/);
    await t.as(user(id.admin), (q) => q("update employers set status = 'approved' where id = $1", [uid]));
    await expect(postJob()).resolves.toEqual([{ employer_id: uid }]);
  });

  it("lets an admin set checks and status", async () => {
    const uid = await t.createUser("+919855555555");
    await t.query("insert into profiles (id, role) values ($1, 'worker')", [uid]);
    await t.query("insert into workers (id, full_name, city, experience) values ($1, 'To Verify', 'Vadodara', '1_3')", [uid]);

    const [w] = await t.as(user(id.admin), (q) =>
      q(
        `update workers set id_check = 'passed', skill_check = 'passed', status = 'approved'
         where id = $1 returning status, id_check`,
        [uid],
      ),
    );
    expect(w).toEqual({ status: "approved", id_check: "passed" });
  });

  it("refuses to approve a worker whose ID or skill check has not passed, even for an admin", async () => {
    const uid = await t.createUser("unchecked@example.com");
    await t.query("insert into profiles (id, role) values ($1, 'worker')", [uid]);
    await t.query("insert into workers (id, full_name, city, experience) values ($1, 'Unchecked', 'Vadodara', '1_3')", [uid]);

    const approve = (set: string) =>
      t.as(user(id.admin), (q) => q(`update workers set ${set} status = 'approved' where id = $1`, [uid]));

    await expect(approve("")).rejects.toThrow("workers_approved_needs_checks");
    await expect(approve("id_check = 'passed',")).rejects.toThrow("workers_approved_needs_checks");
    await expect(approve("id_check = 'passed', skill_check = 'failed',")).rejects.toThrow("workers_approved_needs_checks");

    // The reference check is optional.
    await approve("id_check = 'passed', skill_check = 'passed',");
    // Taking a required check back while still approved is refused too.
    await expect(
      t.as(user(id.admin), (q) => q("update workers set skill_check = 'failed' where id = $1", [uid])),
    ).rejects.toThrow("workers_approved_needs_checks");
  });
});

describe("jobs and the worker's view of them", () => {
  it("lets an approved employer post a job, but not a pending one", async () => {
    const [job] = await t.as(user(id.employer), (q) =>
      q<{ id: string }>(
        `insert into jobs (employer_id, role_id, quantity, urgency, city, wage_min, wage_max)
         values ($1, $2, 3, 'this_week', 'Vadodara', 18000, 22000) returning id`,
        [id.employer, roleId],
      ),
    );
    jobId = job.id;

    await expect(
      t.as(user(id.pendingEmployer), (q) =>
        q("insert into jobs (employer_id, role_id, quantity, city) values ($1, $2, 1, 'Ahmedabad')", [id.pendingEmployer, roleId]),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("stops an employer posting a job under another employer", async () => {
    await expect(
      t.as(user(id.otherEmployer), (q) =>
        q("insert into jobs (employer_id, role_id, quantity, city) values ($1, $2, 1, 'Vadodara')", [id.employer, roleId]),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("shows a worker the job with nothing that identifies the employer", async () => {
    const feed = await t.as(user(id.worker), (q) => q("select * from job_feed"));
    expect(feed).toHaveLength(1);
    expect(feed[0]).toMatchObject({ id: jobId, role_name: "Light vehicle driver", city: "Vadodara", quantity: 3 });
    expect(Object.keys(feed[0])).not.toEqual(expect.arrayContaining(["employer_id"]));
    expect(JSON.stringify(feed[0])).not.toMatch(/Shree Logistics|Nita Shah|9800000003/);
  });

  it("hides the jobs and employers tables from workers", async () => {
    const rows = await t.as(user(id.worker), (q) =>
      q(`select (select count(*)::int from jobs) as jobs,
                (select count(*)::int from employers) as employers,
                (select count(*)::int from profiles) as profiles`),
    );
    expect(rows[0]).toEqual({ jobs: 0, employers: 0, profiles: 1 });
  });

  it("does not show the job feed to anonymous visitors", async () => {
    await expect(t.as(ANON, (q) => q("select * from job_feed"))).rejects.toThrow(/permission denied/);
  });
});

describe("applications and the employer's view of candidates", () => {
  it("lets an approved worker apply, but not an unverified one", async () => {
    await t.as(user(id.worker), (q) => q("insert into applications (job_id, worker_id) values ($1, $2)", [jobId, id.worker]));

    await expect(
      t.as(user(id.pendingWorker), (q) =>
        q("insert into applications (job_id, worker_id) values ($1, $2)", [jobId, id.pendingWorker]),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("stops a worker applying on someone else's behalf or marking themselves hired", async () => {
    await expect(
      t.as(user(id.pendingWorker), (q) => q("insert into applications (job_id, worker_id) values ($1, $2)", [jobId, id.worker])),
    ).rejects.toThrow();
    await expect(
      t.as(user(id.worker), (q) => q("update applications set status = 'hired' where worker_id = $1", [id.worker])),
    ).rejects.toThrow(/row-level security/);
  });

  it("shows the employer a card without name, phone or photo until unlocked", async () => {
    const cards = await t.as(user(id.employer), (q) => q("select * from candidate_cards"));
    expect(cards).toHaveLength(1);
    expect(cards[0]).toMatchObject({
      worker_id: id.worker,
      experience: "3_plus",
      id_check: "passed",
      skill_check: "passed",
      unlocked: false,
      full_name: null,
      phone: null,
      photo_path: null,
    });
  });

  it("gives the employer no other route to the worker's identity", async () => {
    const rows = await t.as(user(id.employer), (q) =>
      q(`select (select count(*)::int from workers) as workers,
                (select count(*)::int from profiles where id <> $1) as other_profiles,
                (select count(*)::int from worker_documents) as documents`, [id.employer]),
    );
    expect(rows[0]).toEqual({ workers: 0, other_profiles: 0, documents: 0 });
  });

  it("shows other employers nothing", async () => {
    expect(await t.as(user(id.otherEmployer), (q) => q("select * from candidate_cards"))).toHaveLength(0);
    expect(await t.as(user(id.otherEmployer), (q) => q("select * from applications"))).toHaveLength(0);
  });

  it("does not let an employer grant themselves an unlock", async () => {
    await expect(
      t.as(user(id.employer), (q) =>
        q("insert into unlocks (employer_id, worker_id, price_paise) values ($1, $2, 0)", [id.employer, id.worker]),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("reveals name and phone once an unlock exists, only to that employer", async () => {
    await t.as(SERVICE, (q) =>
      q("insert into unlocks (employer_id, worker_id, job_id, price_paise) values ($1, $2, $3, 9900)", [id.employer, id.worker, jobId]),
    );
    const [card] = await t.as(user(id.employer), (q) => q("select unlocked, full_name, phone from candidate_cards"));
    expect(card).toEqual({ unlocked: true, full_name: "Ramesh Parmar", phone: "+919800000001" });
  });
});

describe("wallet", () => {
  const claim = (utr: string, extra = "") =>
    `insert into payment_claims (employer_id, submitted_by, amount_paise, method, utr, paid_on ${extra ? ", status" : ""})
     values ($1, $1, 99900, 'upi', '${utr}', current_date ${extra})`;

  it("lets an employer submit a pending payment claim", async () => {
    await t.as(user(id.employer), (q) => q(claim("UTR0001"), [id.employer]));
    const rows = await t.as(user(id.employer), (q) => q("select status, amount_paise::int as amount from payment_claims"));
    expect(rows).toEqual([{ status: "pending", amount: 99900 }]);
  });

  it("refuses a claim that arrives already approved", async () => {
    await expect(t.as(user(id.employer), (q) => q(claim("UTR0002", ", 'approved'"), [id.employer]))).rejects.toThrow(
      /row-level security/,
    );
  });

  it("refuses a bank reference that is already in use, in any letter case", async () => {
    await expect(t.as(user(id.otherEmployer), (q) => q(claim("utr0001"), [id.otherEmployer]))).rejects.toThrow(
      /duplicate key/,
    );
  });

  it("does not let an employer approve or edit their claim", async () => {
    await t.as(user(id.employer), (q) => q("update payment_claims set status = 'approved', amount_paise = 99999900"));
    const [row] = await t.query("select status, amount_paise::int as amount from payment_claims where upper(utr) = 'UTR0001'");
    expect(row).toEqual({ status: "pending", amount: 99900 });
  });

  it("does not let an employer credit their own wallet", async () => {
    await expect(
      t.as(user(id.employer), (q) =>
        q("insert into wallet_ledger (employer_id, amount_paise, kind) values ($1, 10000000, 'topup')", [id.employer]),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("keeps each employer's ledger private", async () => {
    await t.as(SERVICE, (q) =>
      q("insert into wallet_ledger (employer_id, amount_paise, kind) values ($1, 120000, 'topup')", [id.employer]),
    );
    expect(await t.as(user(id.employer), (q) => q("select * from wallet_ledger"))).toHaveLength(1);
    expect(await t.as(user(id.otherEmployer), (q) => q("select * from wallet_ledger"))).toHaveLength(0);
    expect(await t.as(user(id.worker), (q) => q("select * from wallet_ledger"))).toHaveLength(0);
  });

  it("never allows a ledger row to be edited or deleted, even by trusted callers", async () => {
    await expect(t.as(SERVICE, (q) => q("update wallet_ledger set amount_paise = 1"))).rejects.toThrow("APPEND_ONLY");
    await expect(t.query("delete from wallet_ledger")).rejects.toThrow("APPEND_ONLY");
  });
});

describe("documents", () => {
  const upload = (name: string) => `insert into storage.objects (bucket_id, name) values ('worker-documents', '${name}')`;

  it("lets a worker upload into their own folder only", async () => {
    await t.as(user(id.pendingWorker), (q) => q(upload(`${id.pendingWorker}/licence.jpg`)));
    await expect(t.as(user(id.pendingWorker), (q) => q(upload(`${id.worker}/licence.jpg`)))).rejects.toThrow(
      /row-level security/,
    );
    await expect(t.as(user(id.employer), (q) => q(upload(`${id.pendingWorker}/x.jpg`)))).rejects.toThrow(
      /row-level security/,
    );
  });

  it("shows a file to its owner and to admins, never to employers or other workers", async () => {
    const seen = async (who: string) => (await t.as(user(who), (q) => q("select name from storage.objects"))).length;
    expect(await seen(id.pendingWorker)).toBe(1);
    expect(await seen(id.admin)).toBe(1);
    expect(await seen(id.employer)).toBe(0);
    expect(await seen(id.worker)).toBe(0);
  });

  it("only accepts a document row that points into the worker's own folder, and starts it unreviewed", async () => {
    await expect(
      t.as(user(id.pendingWorker), (q) =>
        q("insert into worker_documents (worker_id, kind, storage_path) values ($1, 'id_proof', $2)", [
          id.pendingWorker,
          `${id.worker}/licence.jpg`,
        ]),
      ),
    ).rejects.toThrow(/row-level security/);

    const [doc] = await t.as(user(id.pendingWorker), (q) =>
      q(
        `insert into worker_documents (worker_id, kind, storage_path, status, reviewed_by)
         values ($1, 'driving_licence', $2, 'approved', $1) returning status, reviewed_by`,
        [id.pendingWorker, `${id.pendingWorker}/licence.jpg`],
      ),
    );
    expect(doc).toEqual({ status: "pending", reviewed_by: null });
  });
});

describe("audit trail", () => {
  it("records which admin changed a verification result, and from what to what", async () => {
    await t.as(user(id.admin), (q) =>
      q("update workers set id_check = 'passed', skill_check = 'pending' where id = $1", [id.pendingWorker]),
    );
    const [entry] = await t.query(
      "select actor, action, entity, detail from audit_log where entity_id = $1 order by id desc limit 1",
      [id.pendingWorker],
    );
    expect(entry).toEqual({
      actor: id.admin,
      action: "review",
      entity: "workers",
      detail: {
        before: { id_check: "not_started", skill_check: "not_started" },
        after: { id_check: "passed", skill_check: "pending" },
      },
    });
  });

  it("does not log edits that leave verification untouched", async () => {
    const before = await t.query("select count(*)::int as n from audit_log");
    await t.as(user(id.worker), (q) => q("update workers set available = false where id = $1", [id.worker]));
    expect(await t.query("select count(*)::int as n from audit_log")).toEqual(before);
  });

  it("is readable by admins only", async () => {
    expect(await t.as(user(id.worker), (q) => q("select * from audit_log"))).toHaveLength(0);
    expect((await t.as(user(id.admin), (q) => q("select * from audit_log"))).length).toBeGreaterThan(0);
  });
});

describe("contact form", () => {
  it("accepts a message from an anonymous visitor, who cannot read messages back", async () => {
    await t.as(ANON, (q) =>
      q("insert into contact_messages (name, email, message) values ('Visitor', 'v@example.com', 'Hello')"),
    );
    expect(await t.as(ANON, (q) => q("select * from contact_messages"))).toHaveLength(0);
    expect(await t.as(user(id.admin), (q) => q("select * from contact_messages"))).toHaveLength(1);
  });
});
