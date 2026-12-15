// Browser check of admin login and the admin pages, against a running server
// and the real Supabase project.
//
//   BASE_URL=http://localhost:4398 ADMIN_EMAIL=... ADMIN_PASSWORD=... npx tsx tests/e2e/admin.mts
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:4321";
const EMAIL = process.env.ADMIN_EMAIL;
const PASSWORD = process.env.ADMIN_PASSWORD;
const SHOTS = process.env.SHOTS_DIR;
if (!EMAIL || !PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD.");

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const path = () => new URL(page.url()).pathname;

await page.goto(`${BASE}/admin`);
check("signed-out visit to /admin goes to /login", path() === "/login", path());

await page.fill('input[name="email"]', EMAIL);
await page.fill('input[name="password"]', "definitely-wrong-password");
await page.click('button[type="submit"]');
// Next.js has its own role="alert" route announcer, so target our error by class.
const loginError = (await page.locator(".form-error").textContent({ timeout: 15000 }))?.trim() ?? "";
check("wrong password shows an error and stays on /login", path() === "/login" && /not correct/.test(loginError), loginError);

await page.fill('input[name="email"]', EMAIL);
await page.fill('input[name="password"]', PASSWORD);
await page.click('button[type="submit"]');
await page.waitForURL("**/admin");
check("correct password lands on /admin", path() === "/admin");
check("admin home shows the five queues", (await page.locator(".tile").count()) === 5);
if (SHOTS) await page.screenshot({ path: `${SHOTS}/admin-home.png` });

for (const [url, heading] of [
  ["/admin/verification", "Workers"],
  ["/admin/employers", "Employers"],
  ["/admin/agencies", "Agencies"],
  ["/admin/messages", "Messages"],
] as const) {
  const res = await page.goto(`${BASE}${url}`);
  const h1 = (await page.textContent("h1"))?.trim();
  check(`${url} renders`, res?.status() === 200 && h1 === heading, `status ${res?.status()}, h1 "${h1}"`);
}

await page.goto(`${BASE}/w`);
check("admin is kept out of the worker area", path() === "/admin", path());
await page.goto(`${BASE}/find-work`);
check("signed-in admin is sent home from the sign-up page", path() === "/admin", path());

await page.locator(".logout-btn").click();
await page.waitForURL(`${BASE}/`);
await page.goto(`${BASE}/admin`);
check("after logging out, /admin goes to /login again", path() === "/login", path());

await browser.close();
console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
