export const ROUTES = {
  home: "/",
  hire: "/hire-workers",
  findWork: "/find-work",
  contact: "/contact",
  brand: "/brand",
} as const;

export const NAV_LINKS = [
  { href: "#how", label: "How it Works" },
  { href: "#trust", label: "Trust & Verification" },
  { href: "#categories", label: "Categories" },
  { href: "#pricing", label: "Pricing" },
  { href: ROUTES.contact, label: "Contact" },
];

const CHECK = "M8 13.5l3.5 3.5 6.5-7.5";

export const CARD_CHECKS = [
  { t: "ID checked", d: "Government ID matched to name and mobile", path: CHECK, delay: 0, ring: "#2A3FD1", dash: "none" },
  { t: "Skill confirmed", d: "Licence class and 3+ years verified", path: CHECK, delay: 350, ring: "#2A3FD1", dash: "none" },
  { t: "Reference checked", d: "Optional · previous fleet operator", path: CHECK, delay: 700, ring: "#8C9AF5", dash: "3 3" },
];

export const TRUST = [
  { t: "ID & skill verified", d: "Government ID matched and skill confirmed by our team before a profile goes live.", icon: "M3 5.5h18v11H3z M6.5 9.5h5 M6.5 12.5h3.5" },
  { t: "Published per-hire fee", d: "Fees by category are listed on this page. You see the exact amount before you confirm.", icon: "M3 11.5V4h7.5l8 8-4 4 M7 7.5a.5.5 0 1 0 1 0a.5.5 0 1 0-1 0" },
  { t: "No lock-in", d: "No retainer and no minimum volume. You pay when you hire, not before.", icon: "M5 11h11v6H5z M8 11V7.5a3.5 3.5 0 0 1 6.5-1.8" },
  { t: "Local support", d: "A team in Vadodara you can call directly. [support number]", icon: "M11 20s-6-5.2-6-10a6 6 0 0 1 12 0c0 1.2-.4 2.4-1 3.5 M11 7.8a2.2 2.2 0 1 0 0 4.4a2.2 2.2 0 1 0 0-4.4z" },
];

export const TRACKS = [
  {
    title: "For job seekers",
    cta: "Find Work",
    href: ROUTES.findWork,
    steps: [
      { n: 1, t: "Register in two minutes", d: "Name, mobile number, skill and city. No CV needed." },
      { n: 2, t: "Get verified", d: "Upload your ID or licence. Our team confirms your skill by phone or in person." },
      { n: 3, t: "Get called for jobs", d: "Employers see your verified profile and contact you directly. You agree the wage with them." },
    ],
  },
  {
    title: "For employers",
    cta: "Hire Workers",
    href: ROUTES.hire,
    steps: [
      { n: 1, t: "Post what you need", d: "Role, number of people, city and how soon." },
      { n: 2, t: "Review verified candidates", d: "See each profile and which checks it passed before you commit to anyone." },
      { n: 3, t: "Hire and pay the listed fee", d: "Confirm the hire, see the fee, pay once. Nothing is charged before this step." },
    ],
  },
];

export const PIPELINE = [
  { n: "01", t: "ID checked", d: "Government ID matched to the person, name and mobile number.", delay: 0, ring: "#6F80F7", check: "#FFFFFF", dash: "none" },
  { n: "02", t: "Skill confirmed", d: "Licence class, years of experience and a short practical or phone check by our team.", delay: 450, ring: "#6F80F7", check: "#FFFFFF", dash: "none" },
  { n: "03", t: "Reference checked", d: "Optional. A call to a past employer or contractor, when the worker provides one.", delay: 900, ring: "#6F80F7", check: "#AEB8FF", dash: "4 5" },
  { n: "04", t: "Approved", d: "Profile goes live with each completed check listed. Employers see exactly what passed.", delay: 1350, ring: "#E8912D", check: "#E8912D", dash: "none" },
];

export const CATEGORIES = [
  { t: "Drivers", roles: "LMV, commercial, tempo, forklift", icon: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z M3.5 11h6 M14.5 11h6 M12 14.5V21", live: true },
  { t: "Warehouse & Logistics", roles: "Pickers, packers, loaders, supervisors", icon: "M3 10l9-6 9 6v10H3z M8 20v-7h8v7 M8 16.5h8", live: true },
  { t: "Construction", roles: "Masons, helpers, shuttering, site supervisors", icon: "M3 8h18v12H3z M3 14h18 M9 8v6 M15 14v6" },
  { t: "Manufacturing", roles: "Machine operators, assembly, QC", icon: "M3 20V10l5 3v-3l5 3v-3l5 3V4h3v16z" },
  { t: "Hospitality", roles: "Kitchen staff, stewards, housekeeping", icon: "M4 17h16 M5.5 17a6.5 6.5 0 0 1 13 0 M12 7.5v3 M3 20h18" },
  { t: "Facility & Security", roles: "Guards, facility staff, cleaning crews", icon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" },
  { t: "Delivery", roles: "Two-wheeler riders, last-mile staff", icon: "M3 7.5l9-4 9 4v9l-9 4-9-4z M3 7.5l9 4 9-4 M12 11.5v9" },
  { t: "Skilled Trades", roles: "Electricians, plumbers, welders, fitters", icon: "M13 3L5 13.5h6l-1 7.5 8-10.5h-6z" },
];

export const PRICES: [string, number, number][] = [
  ["Drivers (LMV)", 1500, 2500],
  ["Drivers (commercial / heavy)", 2500, 4000],
  ["Forklift operators", 2000, 3000],
  ["Warehouse helpers & pickers", 800, 1500],
  ["Warehouse supervisors", 2500, 4000],
  ["Other categories", 800, 3000],
];

export const COMPARE = [
  { k: "Pricing", old: "A margin hidden inside the monthly wage bill.", neu: "A one-time per-hire fee, published by category." },
  { k: "Matching", old: "Manual, by phone, often takes days.", neu: "Filtered by category, city and verification status." },
  { k: "Visibility", old: "You find out who's coming on the first day.", neu: "Verified profiles visible before you commit." },
  { k: "Contract", old: "Long lock-in and minimum volumes.", neu: "Pay only when you hire. No lock-in." },
];

export const FAQS = [
  {
    q: "How is this different from a staffing agency?",
    a: "An agency places workers on its own payroll or adds a margin to their wage, and you don't see who is coming or what the margin is. BlueCollar shows you verified profiles before you commit, you hire directly, and you pay a published one-time fee per hire. There's no lock-in contract.",
  },
  {
    q: "What happens if a worker doesn't show up?",
    a: "If a hired worker does not report on the agreed start date, we send a replacement from the verified pool at no extra fee within [replacement window, e.g. 7 days]. No-shows are recorded on the worker's profile.",
  },
  {
    q: "Is my data safe?",
    a: "We collect only what's needed to verify and match: name, mobile number, ID for verification, and work details. Data is handled in line with the DPDP Act, 2023. ID documents are used for verification and not shown to employers; employers see that the check passed.",
  },
  {
    q: "How are workers verified?",
    a: "Four checks: government ID matched to name and mobile number, skill and experience confirmed by our team, an optional reference call, then approval. Each profile lists which checks were completed.",
  },
  {
    q: "What does it cost?",
    a: "Registering and applying is free for job seekers. Employers pay a one-time fee per confirmed hire, by category, listed in the pricing table above. The exact fee is shown before you confirm.",
  },
];

export const inr = (n: number) => n.toLocaleString("en-IN");
