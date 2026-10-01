// Browser check of the whole Milestone 1 flow against a running server and
// the real Supabase project: worker and employer sign up, admin verifies and
// approves, both see the result. Creates throwaway accounts and removes them.
//
//   BASE_URL=http://localhost:4398 ADMIN_EMAIL=... ADMIN_PASSWORD=... \
//     npx tsx --env-file=.env.local tests/e2e/signup.mts
import { createClient } from "@supabase/supabase-js";
import { chromium, type Page } from "playwright-core";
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
const worker = { name: `E2E Worker ${run}`, email: `e2e-worker-${run}@example.com`, phone: `98${run}1` };
const employer = { company: `E2E Logistics ${run}`, email: `e2e-employer-${run}@example.com`, phone: `97${run}2` };
const contactText = `E2E contact message ${run}`;

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const pageErrors: string[] = [];
page.on("pageerror", (e) => pageErrors.push(e.message.slice(0, 200)));
const path = (p: Page = page) => new URL(p.url()).pathname;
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

// A tiny valid PNG to stand in for a licence photo.
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

async function fillWorkerForm(w: { name: string; email: string; phone: string }) {
  await page.goto(`${BASE}/find-work`);
  await page.fill('input[name="full_name"]', w.name);
  await page.fill('input[name="phone"]', w.phone);
  await page.fill('input[name="email"]', w.email);
  await page.fill('input[name="password"]', PASSWORD);
  await page.click('button.chip:has-text("Forklift operator")');
  await page.click('button.chip:has-text("Picker / packer")');
  await page.click('button.chip:has-text("3+ yrs")');
  await page.click('button.chip:has-text("Vadodara")');
}

try {
  // ───── Worker sign-up ─────
  await fillWorkerForm(worker);
  await page.setInputFiles('input[type="file"]', { name: "licence.png", mimeType: "image/png", buffer: png });
  await page.click('button[type="submit"]');
  await page.waitForURL("**/w", { timeout: 30000 });
  check("worker signs up and lands on the worker home", path() === "/w");
  const home = (await page.textContent("main")) ?? "";
  check("worker home greets them and shows verification in progress", home.includes(worker.name) && home.includes("Verification in progress"));
  check("worker's details are shown", home.includes(`+91${worker.phone}`) && home.includes("Forklift operator") && home.includes("Picker / packer"));
  check("uploaded document is listed as under review", home.includes("Under review"));
  await shot("e2e-worker-pending");

  await page.click('button.lang-btn:has-text("हिन्दी")');
  await page.waitForSelector("text=जाँच चल रही है।");
  check("worker home switches to Hindi", ((await page.textContent("main")) ?? "").includes("फोर्कलिफ्ट ऑपरेटर"));
  await shot("e2e-worker-hindi");
  await page.click('button.lang-btn:has-text("English")');
  await page.waitForSelector("text=Verification in progress.");

  await page.goto(`${BASE}/admin`);
  check("worker is kept out of the admin area", path() === "/w", path());
  await logOut();

  // ───── Duplicate mobile number ─────
  await fillWorkerForm({ ...worker, name: "E2E Duplicate", email: `e2e-dup-${run}@example.com` });
  await page.click('button[type="submit"]');
  const dupError = (await page.locator(".form-error").textContent({ timeout: 30000 }))?.trim() ?? "";
  check("a second sign-up with the same mobile number is refused", /mobile number is already registered/.test(dupError), dupError);
  check("the form keeps what was typed after an error", (await page.inputValue('input[name="full_name"]')) === "E2E Duplicate");
  const { data: listed } = await svc.auth.admin.listUsers({ page: 1, perPage: 200 });
  check("the refused sign-up leaves no account behind", !listed.users.some((u) => u.email === `e2e-dup-${run}@example.com`));

  // ───── Employer sign-up ─────
  await page.goto(`${BASE}/hire-workers`);
  await page.fill('input[name="company_name"]', employer.company);
  await page.fill('input[name="contact_person"]', "E2E Contact");
  await page.fill('input[name="phone"]', employer.phone);
  await page.fill('input[name="gst_pan"]', "abcde1234f");
  await page.click('button.chip:has-text("Logistics")');
  await page.click('button.chip:has-text("Forklift operator")');
  await page.click('button.chip:has-text("This week")');
  await page.click('button.chip:has-text("Ahmedabad")');
  await page.click('button[aria-label="Increase"]');
  await page.fill('input[name="email"]', employer.email);
  await page.fill('input[name="password"]', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL("**/e", { timeout: 30000 });
  const eHome = (await page.textContent("main")) ?? "";
  check("employer signs up and lands on the dashboard, awaiting review", eHome.includes(employer.company) && eHome.includes("being reviewed"));
  check("employer's details are shown, GST/PAN in capitals", eHome.includes("ABCDE1234F") && eHome.includes(`+91${employer.phone}`));
  await shot("e2e-employer-pending");
  await page.goto(`${BASE}/w`);
  check("employer is kept out of the worker area", path() === "/e", path());
  await logOut();

  // ───── Contact form ─────
  await page.goto(`${BASE}/contact`);
  await page.fill('input[name="name"]', "E2E Visitor");
  await page.fill('input[name="email"]', "visitor@example.com");
  await page.fill('textarea[name="message"]', contactText);
  await page.click('button[type="submit"]');
  await page.waitForSelector("text=Message received");
  check("contact form confirms the message was received", true);

  // ───── Admin verifies ─────
  await logIn(ADMIN_EMAIL, ADMIN_PASSWORD, "/admin");
  await page.goto(`${BASE}/admin/verification`);
  const card = page.locator("article.admin-card", { hasText: worker.name });
  check("admin sees the new worker in the waiting list", (await card.count()) === 1);
  check("the card shows mobile, city and skills", /\+91/.test((await card.textContent()) ?? "") && ((await card.textContent()) ?? "").includes("Forklift operator"));
  check("approve is disabled until checks pass", await card.locator('button:has-text("Approve worker")').isDisabled());

  const docLink = await card.locator('a:has-text("Open id proof")').getAttribute("href");
  const docRes = docLink ? await page.request.get(docLink) : null;
  check("admin can open the uploaded document", docRes?.status() === 200, `status ${docRes?.status()}, ${docRes?.headers()["content-type"]}`);
  const anonRes = docLink ? await page.request.get(docLink.split("?")[0].replace("/sign/", "/public/")) : null;
  check("the document is not publicly reachable without the signed link", (anonRes?.status() ?? 0) >= 400, `status ${anonRes?.status()}`);

  const row = (label: string) => card.locator("li.row", { hasText: label });
  await row("ID checked").locator('button:has-text("Pass")').click();
  await row("ID checked").locator('.pill:has-text("Passed")').waitFor();
  check("approve is still disabled with only the ID check passed", await card.locator('button:has-text("Approve worker")').isDisabled());
  await row("Skill confirmed").locator('button:has-text("Pass")').click();
  await row("Skill confirmed").locator('.pill:has-text("Passed")').waitFor();
  await card.locator('button:has-text("Accept")').click();
  await card.locator('.pill:has-text("Accepted")').waitFor();
  await shot("e2e-admin-verification");
  await card.locator('button:has-text("Approve worker")').click();
  await card.waitFor({ state: "detached" });
  await page.goto(`${BASE}/admin/verification?status=approved`);
  check("approved worker moves to the approved list", (await page.locator("article.admin-card", { hasText: worker.name }).count()) === 1);

  await page.goto(`${BASE}/admin/employers`);
  const eCard = page.locator("article.admin-card", { hasText: employer.company });
  const eText = (await eCard.textContent()) ?? "";
  check("admin sees the employer and what they need", eText.includes("2 × Forklift operator") && eText.includes("This week"), eText.slice(0, 0));
  await eCard.locator('button:has-text("Approve employer")').click();
  await eCard.waitFor({ state: "detached" });
  check("employer is approved", true);

  await page.goto(`${BASE}/admin/messages`);
  check("admin sees the contact message", ((await page.textContent("main")) ?? "").includes(contactText));
  await page.goto(`${BASE}/admin`);
  await shot("e2e-admin-home");
  await logOut();

  // ───── Both sides see the result ─────
  await logIn(worker.email, PASSWORD, "/w");
  const verified = (await page.textContent("main")) ?? "";
  check("worker now sees they are verified, with the document accepted", verified.includes("You are verified") && verified.includes("Accepted"));
  await shot("e2e-worker-verified");
  await logOut();

  await logIn(employer.email, PASSWORD, "/e");
  const approvedHome = (await page.textContent("main")) ?? "";
  check(
    "employer now sees the approved dashboard, with posting open",
    approvedHome.includes("Open jobs") && approvedHome.includes("Wallet balance") && (await page.locator('a:has-text("Post a job")').count()) === 1,
  );
  await logOut();

  // ───── Audit trail ─────
  const { data: workerRow } = await svc.from("workers").select("id").eq("full_name", worker.name).single();
  const { data: audit } = await svc.from("audit_log").select("actor, detail").eq("entity_id", workerRow!.id).order("id");
  const { data: adminProfile } = await svc.from("profiles").select("id").eq("role", "admin").limit(1).single();
  check(
    "each verification decision is in the audit log under the admin's id",
    (audit ?? []).length === 3 && (audit ?? []).every((a) => a.actor === adminProfile!.id),
    `${audit?.length} entries`,
  );

  check("no JavaScript errors in the browser", pageErrors.length === 0, pageErrors.join(" | "));
} finally {
  // ───── Clean up the throwaway data ─────
  const { data } = await svc.auth.admin.listUsers({ page: 1, perPage: 200 });
  for (const u of data?.users ?? []) {
    if (!u.email?.startsWith("e2e-")) continue;
    const { data: files } = await svc.storage.from("worker-documents").list(u.id);
    if (files?.length) await svc.storage.from("worker-documents").remove(files.map((f) => `${u.id}/${f.name}`));
    await svc.auth.admin.deleteUser(u.id);
  }
  await svc.from("contact_messages").delete().eq("message", contactText);
  await browser.close();
}

console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
