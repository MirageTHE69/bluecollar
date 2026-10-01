// Browser check of the Milestone 2 flow against a running server and the real
// Supabase project: post a job, apply, top up the wallet, unlock a contact.
//
// It creates accounts named "E2E …" (emails e2e-…@example.com). Because the
// wallet ledger is append-only they cannot be deleted through the API; run
// supabase/cleanup-test-data.sql to remove them.
//
//   BASE_URL=http://localhost:4398 ADMIN_EMAIL=... ADMIN_PASSWORD=... \
//     npx tsx --env-file=.env.local tests/e2e/marketplace.mts
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright-core";
import { nodeClientOptions } from "../../lib/supabase/node-options";

const BASE = process.env.BASE_URL ?? "http://localhost:4321";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SHOTS = process.env.SHOTS_DIR;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD.");

const svc = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  ...nodeClientOptions,
  auth: { persistSession: false, autoRefreshToken: false },
});

const run = Date.now().toString().slice(-7);
const PASSWORD = "e2e-test-password";
const worker = { name: `E2E Ramesh ${run}`, email: `e2e-worker-${run}@example.com`, phone: `+9198${run}1` };
const newbie = { name: `E2E Newbie ${run}`, email: `e2e-newbie-${run}@example.com`, phone: `+9198${run}2` };
const employer = { company: `E2E Logistics ${run}`, contact: `E2E Nita ${run}`, email: `e2e-employer-${run}@example.com`, phone: `+9197${run}3` };
const UTR = `E2EUTR${run}`;

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};
const must = <T,>(result: { data: T; error: { message: string } | null }, what: string): T => {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  return result.data;
};

// ───── Accounts, created directly so this test does not repeat the sign-up test ─────
async function account(email: string, role: "worker" | "employer", phone: string) {
  const { user } = must(await svc.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true }), "create user");
  must(await svc.from("profiles").insert({ id: user!.id, role, phone }), "create profile");
  return user!.id;
}
const forklift = must(await svc.from("roles").select("id").eq("name", "Forklift operator").single(), "role").id as number;

const workerId = await account(worker.email, "worker", worker.phone);
must(await svc.from("workers").insert({ id: workerId, full_name: worker.name, city: "Vadodara", experience: "3_plus", id_check: "passed", skill_check: "passed", status: "approved" }), "worker");
must(await svc.from("worker_roles").insert({ worker_id: workerId, role_id: forklift }), "worker role");

const newbieId = await account(newbie.email, "worker", newbie.phone);
must(await svc.from("workers").insert({ id: newbieId, full_name: newbie.name, city: "Vadodara", experience: "fresher" }), "newbie");
must(await svc.from("worker_roles").insert({ worker_id: newbieId, role_id: forklift }), "newbie role");

const employerId = await account(employer.email, "employer", employer.phone);
must(await svc.from("employers").insert({ id: employerId, company_name: employer.company, contact_person: employer.contact, city: "Vadodara", status: "approved" }), "employer");

const originalPayment = must(await svc.from("platform_settings").select("value").eq("key", "payment_details").single(), "settings").value;

const browser = await chromium.launch({ channel: "chrome" });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const pageErrors: string[] = [];
page.on("pageerror", (e) => pageErrors.push(e.message.slice(0, 200)));
const main = async () => (await page.textContent("main")) ?? "";
const shot = async (name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
};
async function logIn(email: string, password: string, home: string) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL(`**${home}`);
}
async function logOut() {
  await page.locator(".logout-btn").click();
  await page.waitForURL(`${BASE}/`);
}
async function submitClaim(utr: string, amount?: string) {
  await page.goto(`${BASE}/e/wallet`);
  if (amount) await page.fill('input[name="amount"]', amount);
  else await page.click('button.pack:has-text("Pay ₹999")');
  await page.fill('input[name="utr"]', utr);
  await page.click('button[type="submit"]');
}

let jobUrl = "";
try {
  // ───── Employer posts a job ─────
  await logIn(employer.email, PASSWORD, "/e");
  check("approved employer sees the dashboard tiles", (await page.locator(".tile").count()) === 3);
  await page.goto(`${BASE}/e/jobs/new`);
  await page.click('button.chip:has-text("Forklift operator")');
  await page.fill('input[name="quantity"]', "2");
  await page.click('button.chip:has-text("This week")');
  await page.click('button.chip:has-text("Vadodara")');
  await page.fill('input[name="wage_min"]', "18000");
  await page.fill('input[name="wage_max"]', "22000");
  await page.fill('textarea[name="description"]', "Day shift. Reach truck experience helps.");
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/e\/jobs\/[0-9a-f-]{36}$/, { timeout: 30000 });
  jobUrl = page.url();
  const posted = await main();
  check("job is posted and shows its details", posted.includes("2 × Forklift operator") && posted.includes("₹18,000–₹22,000") && posted.includes("Candidates (0)"));
  await shot("m2-job-posted");
  await logOut();

  // ───── Worker sees it, with the employer masked, and applies ─────
  await logIn(worker.email, PASSWORD, "/w");
  await page.goto(`${BASE}/w/jobs`);
  const feed = await page.content();
  check("verified worker sees the job in their feed", feed.includes("Forklift operator") && feed.includes("₹18,000–₹22,000"));
  check(
    "nothing in the feed identifies the employer",
    ![employer.company, employer.contact, employer.phone, employer.phone.slice(3), employer.email, employerId].some((s) => feed.includes(s)),
  );
  await shot("m2-worker-feed");
  await page.click('main button:has-text("Apply")');
  await page.waitForSelector("text=✓ Applied");
  check("worker applies", true);
  await page.goto(`${BASE}/w/applications`);
  check("application is listed, employer still anonymous", (await main()).includes("has not opened your contact yet") && !(await page.content()).includes(employer.company));
  await logOut();

  await logIn(newbie.email, PASSWORD, "/w");
  await page.goto(`${BASE}/w/jobs`);
  check("unverified worker sees the job but cannot apply", (await main()).includes("once your verification is complete") && (await page.locator('main button:has-text("Apply")').isDisabled()));
  await logOut();

  // ───── Employer sees a masked candidate; unlock needs money ─────
  await logIn(employer.email, PASSWORD, "/e");
  await page.goto(jobUrl);
  const locked = await page.content();
  const lockedText = await main();
  check(
    "employer sees one candidate with checks and skills",
    (await page.locator(".candidate").count()) === 1 &&
      ["Candidate 1", "✓ ID checked", "✓ Skill confirmed", "Reference checked: not done", "Skills: Forklift operator"].every((s) => lockedText.includes(s)),
  );
  check(
    "the candidate's name and phone are not on the page before unlocking",
    ![worker.name, worker.phone, worker.phone.slice(3), worker.email].some((s) => locked.includes(s)),
  );
  check("the unlock button states the exact charge", (await page.locator('button:has-text("Unlock contact")').textContent())?.includes("₹116.82") ?? false);
  await shot("m2-candidate-locked");
  await page.click('button:has-text("Unlock contact")');
  const short = (await page.locator("form .form-error").textContent({ timeout: 20000 })) ?? "";
  check("unlock is refused with an empty wallet", short.includes("balance is too low"), short.trim());

  // ───── Top up: claim → admin confirms ─────
  await page.goto(`${BASE}/e/wallet`);
  check("wallet starts at zero", ((await page.textContent("h1")) ?? "").includes("₹0"));
  await submitClaim(UTR);
  await page.waitForSelector("text=Payment details received.");
  await page.reload();
  const pendingWallet = await main();
  check("claim shows as being checked and the balance has not moved", pendingWallet.includes("Being checked") && pendingWallet.includes(UTR) && ((await page.textContent("h1")) ?? "").includes("₹0"));
  await submitClaim(UTR.toLowerCase());
  const dup = (await page.locator("form .form-error").textContent({ timeout: 20000 })) ?? "";
  check("the same reference number cannot be submitted twice", dup.includes("already been submitted"), dup.trim());
  await logOut();

  await logIn(ADMIN_EMAIL, ADMIN_PASSWORD, "/admin");
  await page.goto(`${BASE}/admin/settings`);
  await page.fill('input[name="upi_id"]', "e2etest@upi");
  await page.fill('input[name="payee_name"]', "E2E Payee");
  await page.click('button:has-text("Save payment details")');
  await page.waitForSelector(".form-ok");
  check("admin saves the payment details", true);

  await page.goto(`${BASE}/admin/payments`);
  const claimCard = page.locator("article.admin-card", { hasText: employer.company });
  check("admin sees the claim with amount and reference", ((await claimCard.textContent()) ?? "").includes("₹999") && ((await claimCard.textContent()) ?? "").includes(UTR));
  await shot("m2-admin-payments");
  await claimCard.locator('button:has-text("Money received")').click();
  await claimCard.waitFor({ state: "detached", timeout: 20000 });
  check("admin confirms the payment", true);
  await logOut();

  // ───── Unlock ─────
  await logIn(employer.email, PASSWORD, "/e");
  await page.goto(`${BASE}/e/wallet`);
  const funded = await main();
  check("wallet is credited with the pack amount: ₹999 paid, ₹1,200 credit", ((await page.textContent("h1")) ?? "").includes("₹1,200") && funded.includes("Credit pack bonus") && funded.includes("Confirmed"));
  check("add-money screen shows the UPI ID and a QR code", funded.includes("e2etest@upi") && (await page.locator(".qr svg").count()) === 1);
  await shot("m2-wallet-funded");

  await page.goto(jobUrl);
  await page.click('button:has-text("Unlock contact")');
  await page.waitForSelector(".contact-box", { timeout: 20000 });
  const unlocked = await main();
  check("unlocking reveals the candidate's name and phone", unlocked.includes(worker.name) && unlocked.includes(worker.phone));
  check("the unlock button is gone, so it cannot be charged twice", (await page.locator('button:has-text("Unlock contact")').count()) === 0);
  await shot("m2-candidate-unlocked");

  await page.goto(`${BASE}/e/wallet`);
  const after = await main();
  check("wallet is charged exactly ₹116.82", ((await page.textContent("h1")) ?? "").includes("₹1,083.18") && after.includes("−₹116.82"));
  check("the charge carries an invoice number", /Invoice BC-\d{4}-\d{5}/.test(after));

  // ───── A second claim is rejected with a reason ─────
  await submitClaim(`${UTR}B`, "500");
  await page.waitForSelector("text=Payment details received.");
  await logOut();
  await logIn(ADMIN_EMAIL, ADMIN_PASSWORD, "/admin");
  await page.goto(`${BASE}/admin/payments`);
  const second = page.locator("article.admin-card", { hasText: `${UTR}B` });
  await second.locator('input[name="reason"]').fill("Not found in bank statement");
  await second.locator('button:has-text("Reject")').click();
  await second.waitFor({ state: "detached", timeout: 20000 });
  await logOut();
  await logIn(employer.email, PASSWORD, "/e");
  await page.goto(`${BASE}/e/wallet`);
  const rejected = await main();
  check("a rejected claim shows the reason and credits nothing", rejected.includes("Not found in bank statement") && ((await page.textContent("h1")) ?? "").includes("₹1,083.18"));

  // ───── Closing the job removes it from the feed ─────
  await page.goto(jobUrl);
  await page.click('button:has-text("Close job")');
  await page.waitForSelector(".pill:has-text('Closed')");
  await logOut();

  await logIn(worker.email, PASSWORD, "/w");
  await page.goto(`${BASE}/w/applications`);
  const told = await main();
  check("worker is told which company has their number", told.includes(employer.company) && told.includes("has your number") && told.includes(employer.contact));
  await shot("m2-worker-contacted");
  await page.goto(`${BASE}/w/jobs`);
  check("a closed job leaves the feed", !(await main()).includes("₹18,000–₹22,000"));
  await logOut();

  // ───── The books ─────
  const ledger = must(await svc.from("wallet_ledger").select("amount_paise, kind").eq("employer_id", employerId).order("id"), "ledger");
  check(
    "ledger holds exactly: top-up 999, bonus 201, unlock −116.82",
    JSON.stringify(ledger.map((l) => [l.kind, Number(l.amount_paise)])) === JSON.stringify([["topup", 99900], ["bonus", 20100], ["unlock", -11682]]),
    JSON.stringify(ledger),
  );
  check("no JavaScript errors in the browser", pageErrors.length === 0, pageErrors.join(" | "));
} finally {
  await browser.close();
  // Put the real payment details back and take the test company out of circulation.
  await svc.from("platform_settings").update({ value: originalPayment }).eq("key", "payment_details");
  await svc.from("jobs").update({ status: "closed" }).eq("employer_id", employerId);
  await svc.from("employers").update({ status: "rejected" }).eq("id", employerId);
  await svc.from("workers").update({ status: "rejected" }).eq("id", workerId);
  await svc.auth.admin.deleteUser(newbieId);
}

console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) failed.`);
console.log("Test accounts remain in the database. Remove them with supabase/cleanup-test-data.sql.");
process.exit(failed === 0 ? 0 : 1);
