/**
 * Public employer plans, as listed on /pricing. These are introductory launch prices for the
 * marketing site only; billing in the app (lib/pricing.ts) still uses the per-hire fee.
 */
export type Plan = { t: string; price: string; per: string; gst?: string; for: string; items: string[]; popular?: boolean };

export const EMPLOYER_PLANS: Plan[] = [
  {
    t: "Free",
    price: "₹0",
    per: "to start",
    for: "Try Bluecoller with your first vacancy",
    items: ["First job posting free", "Browse verified worker profiles", "Limited contact unlocks"],
  },
  {
    t: "Starter",
    price: "₹900",
    per: "per 3 months + GST",
    gst: "₹1,062 incl. GST",
    for: "Shops, small contractors and single sites",
    items: ["Active job postings", "Contact unlock credits", "Basic candidate filters", "Email & WhatsApp support"],
  },
  {
    t: "Growth",
    price: "₹3,000",
    per: "per 3 months + GST",
    gst: "₹3,540 incl. GST",
    for: "Growing businesses hiring every month",
    items: ["More postings and credits", "Advanced filters: skill, distance, availability", "Verified-only search", "Priority listing"],
    popular: true,
  },
  {
    t: "Business",
    price: "₹6,902",
    per: "per year + GST",
    gst: "₹8,144 incl. GST",
    for: "Factories, warehouses and multi-site teams",
    items: ["High posting limits", "Bulk contact credits", "Multiple team logins", "Dedicated support"],
  },
  {
    t: "Enterprise",
    price: "Custom",
    per: "₹25,000 – ₹1 lakh+",
    for: "Large and recurring workforce needs",
    items: ["Bulk hiring & workforce RFQs", "Account manager", "Custom verification & assessments", "Reports and integrations"],
  },
];

/** Credits: used to unlock contacts and boost listings. */
export const CREDITS: [string, string][] = [
  ["Unlock one worker contact", "1 credit"],
  ["Boost a job posting for 7 days", "Credits as listed in your plan"],
  ["Urgent hiring tag", "Credits as listed in your plan"],
  ["Credits included", "With every paid plan; top-ups available"],
];

export const PAY_PER_HIRE: [string, string][] = [
  ["Standard roles (helpers, drivers, loaders)", "₹499 – ₹999 per hire"],
  ["Skilled roles (electricians, welders, operators)", "₹1,500 – ₹3,000 per hire"],
  ["High-volume hiring", "Negotiated rate"],
];

export const PARTNER_PLANS = [
  { t: "Staffing Pro", price: "₹3,422 / month or ₹24,999 / year", d: "Manage candidates, respond to RFQs and supply workers to verified employers." },
  { t: "Contractor Workforce Management", price: "₹5,900 / month", d: "Digitise your crew: attendance, deployment and worker records in one place." },
  { t: "Training Provider", price: "₹5,900 / year", d: "List courses, run assessments and connect trained candidates to employers." },
];

/** Bluecoller Verified: optional checks a worker or employer can request. */
export const VERIFICATION_FEES: [string, string][] = [
  ["Mobile verification", "Free"],
  ["Document verification", "₹49 – ₹99"],
  ["Experience verification", "₹99 – ₹199"],
  ["Skill assessment", "₹199 – ₹499"],
  ["Advanced trade assessment", "₹499 – ₹1,499"],
];
