import { AGENCY_SIGNUP } from "./agency";

export const ROUTES = {
  home: "/",
  hire: "/hire-workers",
  registerAgency: AGENCY_SIGNUP,
  findWork: "/find-work",
  login: "/login",
  workerJobs: "/w/jobs",
  contact: "/contact",
  brand: "/brand",
  industries: "/industries",
  skills: "/skill-development",
  rfq: "/workforce-rfq",
  verification: "/skill-verification",
  franchise: "/franchise",
  institutions: "/institutions",
  about: "/about",
  pricing: "/pricing",
} as const;

export type NavLink = { label: string; href: string; desc?: string };
export type NavItem = { label: string; href?: string; items?: NavLink[] };

/** Main menu. Items with `items` open a dropdown; items with only `href` are plain links. */
export const NAV: NavItem[] = [
  {
    label: "Find Jobs",
    items: [
      { label: "Register as a worker", desc: "Free. No CV needed.", href: ROUTES.findWork },
      { label: "Browse jobs", desc: "For registered workers", href: ROUTES.workerJobs },
      { label: "Jobs by industry", desc: "18 industries, opening in phases", href: ROUTES.industries },
      { label: "Get verified", desc: "How your profile is checked", href: ROUTES.verification },
    ],
  },
  {
    label: "Hire Workforce",
    items: [
      { label: "Post a requirement", desc: "Hire one or a few workers", href: ROUTES.hire },
      { label: "Register a staffing agency", desc: "Hire workers for client assignments", href: ROUTES.registerAgency },
      { label: "Bulk hiring", desc: "10 to 500+ workers via RFQ", href: ROUTES.rfq },
      { label: "Employer services", desc: "Individual, bulk, skilled, training", href: `${ROUTES.about}#employers` },
      { label: "Pricing", desc: "Plans from ₹900 + GST, first job free", href: ROUTES.pricing },
    ],
  },
  {
    label: "Skills",
    items: [
      { label: "Find courses", desc: "Industry-oriented training", href: `${ROUTES.skills}#courses` },
      { label: "Skill assessment", desc: "Practical, scored checks", href: `${ROUTES.verification}#passport` },
      { label: "Certification", desc: "Awarding bodies and validity", href: `${ROUTES.skills}#course-page` },
      { label: "Training centres", desc: "Own and partner centres", href: ROUTES.franchise },
    ],
  },
  {
    label: "RFQs",
    items: [
      { label: "Post a manpower RFQ", desc: "Bulk workforce requirement", href: `${ROUTES.rfq}#post` },
      { label: "How RFQs work", desc: "From requirement to award", href: `${ROUTES.rfq}#how` },
      { label: "Contractor registration", desc: "For agencies and suppliers", href: `${ROUTES.rfq}#partners` },
    ],
  },
  { label: "Industries", href: ROUTES.industries },
  {
    label: "Partners",
    items: [
      { label: "Franchise opportunity", desc: "Open a Bluecoller skill centre", href: ROUTES.franchise },
      { label: "Colleges & ITIs", desc: "Placements and internships", href: ROUTES.institutions },
      { label: "Training institutes", desc: "Courses and assessments", href: `${ROUTES.institutions}#training` },
      { label: "Employers & CSR partners", desc: "Sponsored skill programmes", href: `${ROUTES.institutions}#partners` },
    ],
  },
  {
    label: "About",
    items: [
      { label: "About Bluecoller", desc: "Mission and business model", href: ROUTES.about },
      { label: "Trust & verification", desc: "What each check means", href: ROUTES.verification },
      { label: "Contact", desc: "Support and business enquiries", href: ROUTES.contact },
    ],
  },
];

export const CURRENT_COVERAGE =
  "Currently onboarding workers and employers in Ahmedabad and Vadodara. More locations and occupational categories open in phases.";

const CHECK = "M8 13.5l3.5 3.5 6.5-7.5";

/** The sample Workforce Passport in the hero. Each check stands on its own; there is no overall "fully verified". */
export const PASSPORT_CHECKS = [
  { t: "Mobile verified", d: "OTP confirmed on registration", done: true, delay: 0 },
  { t: "Experience verified", d: "8 years · confirmed with past employers", done: true, delay: 300 },
  { t: "Skills", d: "ARC/MIG welding, fabrication, cutting", done: true, delay: 600 },
  { t: "Skill assessment", d: "Pending · practical test booked", done: false, delay: 0 },
].map((c) => ({ ...c, path: CHECK }));

/** The six business pillars. */
export const PILLARS = [
  { n: "01", t: "Jobs & Recruitment", d: "Verified job listings and direct hiring.", href: ROUTES.findWork },
  { n: "02", t: "Workforce Passport", d: "Free work profile in 60 seconds. No CV needed.", href: ROUTES.verification },
  { n: "03", t: "Skill Development", d: "Practical, industry-oriented training.", href: ROUTES.skills },
  { n: "04", t: "Employer Services", d: "Individual, bulk and skilled hiring.", href: ROUTES.hire },
  { n: "05", t: "Institutions & Franchise", d: "Colleges, ITIs and skill centres.", href: ROUTES.institutions },
  { n: "06", t: "Workforce RFQs", d: "Bulk manpower, quoted by verified partners.", href: ROUTES.rfq },
];

/** "One platform. Four important communities." */
export const AUDIENCES = [
  {
    t: "For Workers",
    d: "Find jobs, create your skill profile, get verified and access training opportunities.",
    cta: "Register as a worker",
    href: ROUTES.findWork,
    icon: "M12 3.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z M5 20.5c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5",
  },
  {
    t: "For Employers",
    d: "Find suitable workers, post vacancies, manage bulk hiring and access verified talent.",
    cta: "Hire workers",
    href: ROUTES.hire,
    icon: "M3 20V9l6 3.5V9l6 3.5V4h6v16z M7 16.5h2 M12 16.5h2 M17 16.5h1",
  },
  {
    t: "For Training Institutes",
    d: "Offer industry-oriented training, practical assessments and employment connections.",
    cta: "Partner your institute",
    href: ROUTES.institutions,
    icon: "M2.5 9L12 4.5 21.5 9 12 13.5z M6.5 11v5c1.5 1.6 3.4 2.5 5.5 2.5s4-.9 5.5-2.5v-5 M21.5 9v5.5",
  },
  {
    t: "For Franchise Partners",
    d: "Establish a Bluecoller skill centre and take part in India's growing workforce development ecosystem.",
    cta: "Explore the franchise",
    href: ROUTES.franchise,
    icon: "M3.5 10.5L12 4l8.5 6.5 M5.5 9v11h13V9 M10 20v-5.5h4V20",
  },
];

/** "Learn Today. Work Tomorrow." Status must say what is real: available, upcoming or partner-delivered. */
export type CourseStatus = "Available" | "Upcoming" | "Partner-delivered";

export const FUTURE_COURSES: { t: string; d: string; status: CourseStatus }[] = [
  { t: "Industrial automation & PLC", d: "Ladder logic, sensors, panel basics", status: "Upcoming" },
  { t: "Robotics & machine operation", d: "Robot-cell operation and safety", status: "Upcoming" },
  { t: "CNC & precision manufacturing", d: "CNC/VMC setting, measurement", status: "Upcoming" },
  { t: "EV maintenance & batteries", d: "Diagnostics, battery systems, charging", status: "Upcoming" },
  { t: "Solar & renewable energy", d: "Installation, maintenance, inverters", status: "Upcoming" },
  { t: "Refrigeration & HVAC", d: "Installation, servicing, gas handling", status: "Upcoming" },
  { t: "Industrial IoT & predictive maintenance", d: "Monitoring, data, condition checks", status: "Upcoming" },
  { t: "Warehouse automation & logistics", d: "Forklift, inventory, WMS basics", status: "Upcoming" },
];

export const EMPLOYER_CAN = [
  "Search verified worker profiles",
  "Post individual job vacancies",
  "Raise bulk manpower requirements",
  "Request staffing proposals",
  "Find specialised skilled workers",
  "Connect with training and recruitment partners",
];

export const EMPLOYER_SERVICES = [
  { t: "Individual hiring", d: "Find one or a few workers." },
  { t: "Bulk recruitment", d: "Hire 10 to 500 workers." },
  { t: "Contract workforce", d: "Connect with suitable, verified contractors." },
  { t: "Skilled recruitment", d: "Source specialised technicians." },
  { t: "Replacement assistance", d: "Support under agreed replacement terms." },
  { t: "Training requirements", d: "Train workers for specific job roles." },
];

export const WHY = [
  { t: "Verified worker profiles", d: "Each check is shown on its own, so you know exactly what was verified." },
  { t: "Transparent recruitment charges", d: "Fees are published. You see the amount before you confirm a hire." },
  { t: "Skill development & assessments", d: "Practical training and scored assessments, not just certificates." },
  { t: "Industry-connected training", d: "Courses built around the roles employers are hiring for." },
  { t: "Employer-focused recruitment", d: "From a single hire to a 500-worker RFQ, in one place." },
  { t: "Local and national reach", d: "Starting in Gujarat, expanding state by state." },
  { t: "Structured institutional partnerships", d: "Colleges, ITIs and training centres connected to employers." },
];

export const TRACKS = [
  {
    title: "For job seekers",
    cta: "Find Work",
    href: ROUTES.findWork,
    steps: [
      { n: 1, t: "Register in 60 seconds", d: "What work you do, where, your experience and mobile OTP. No CV needed." },
      { n: 2, t: "Get verified", d: "Upload your ID or licence. Our team confirms your skill by phone or in person." },
      { n: 3, t: "Get called for jobs", d: "Employers see your verified profile and contact you directly. You agree the wage with them." },
    ],
  },
  {
    title: "For employers",
    cta: "Hire Workers",
    href: ROUTES.hire,
    steps: [
      { n: 1, t: "Post what you need", d: "Role, number of people, city and how soon. For bulk needs, raise an RFQ." },
      { n: 2, t: "Review verified candidates", d: "See each profile and which checks it passed before you commit to anyone." },
      { n: 3, t: "Hire and pay the listed fee", d: "Confirm the hire, see the fee, pay once. Nothing is charged before this step." },
    ],
  },
];

export const PIPELINE = [
  { n: "01", t: "Identity checked", d: "Government ID matched to the person, name and mobile number.", delay: 0, ring: "#6F80F7", check: "#FFFFFF", dash: "none" },
  { n: "02", t: "Skill confirmed", d: "Licence class, qualification and a short practical or phone check by our team.", delay: 450, ring: "#6F80F7", check: "#FFFFFF", dash: "none" },
  { n: "03", t: "Reference checked", d: "Optional. A call to a past employer or contractor, when the worker provides one.", delay: 900, ring: "#6F80F7", check: "#AEB8FF", dash: "4 5" },
  { n: "04", t: "Approved", d: "Profile goes live with each completed check listed. Never a blanket “fully verified”.", delay: 1350, ring: "#E8912D", check: "#E8912D", dash: "none" },
];

export const COMPARE = [
  { k: "Pricing", old: "A margin hidden inside the monthly wage bill.", neu: "A one-time per-hire fee, published by category." },
  { k: "Matching", old: "Manual, by phone, often takes days.", neu: "Filtered by category, city and verification status." },
  { k: "Visibility", old: "You find out who's coming on the first day.", neu: "Verified profiles visible before you commit." },
  { k: "Contract", old: "Long lock-in and minimum volumes.", neu: "Pay only when you hire. No lock-in." },
];

/** How Bluecoller earns. Workers never pay to apply for a job. */
export const REVENUE_MODEL = [
  ["Job seekers", "Free registration and job applications"],
  ["Employers", "Free first job posting, plans from ₹900 + GST, or pay per hire"],
  ["Employers, credits", "Contact unlocks and job boosts"],
  ["Employers, bulk hiring", "RFQ or managed recruitment fee"],
  ["Recruitment partners & contractors", "Staffing Pro and Contractor Workforce Management plans"],
  ["Training institutes", "Institutional partnership packages"],
  ["Individual learners", "Course fees, where applicable"],
  ["Franchisees", "Initial onboarding and annual brand fee"],
  ["Bluecoller Verified", "Optional document, experience and skill checks"],
  ["Corporate employers", "Custom workforce and training contracts"],
];

export const FAQS = [
  {
    q: "How is this different from a staffing agency?",
    a: "An agency places workers on its own payroll or adds a margin to their wage, and you don't see who is coming or what the margin is. Bluecoller shows you verified profiles before you commit, you hire directly, and you pay a published plan or per-hire fee. There's no lock-in contract.",
  },
  {
    q: "Do workers pay anything?",
    a: "No. Registering, creating your Workforce Passport and applying for jobs is free for workers, forever. Some training courses and skill assessments may carry a fee; that fee is always shown before you enrol.",
  },
  {
    q: "What is a Workforce RFQ?",
    a: "A job posting is for an individual vacancy. An RFQ is for a company that needs a defined number of workers, often across several roles, locations or shifts. You describe the requirement once, we verify your company, and eligible verified partners send you quotations to compare.",
  },
  {
    q: "What happens if a worker doesn't show up?",
    a: "If a hired worker does not report on the agreed start date, we send a replacement from the verified pool at no extra fee within [replacement window, e.g. 7 days]. No-shows are recorded on the worker's profile.",
  },
  {
    q: "How are workers verified?",
    a: "Identity, qualification, experience, skill assessment and employer reference are separate checks. Each profile lists which ones were completed. We never show an overall “fully verified” status when only identity has been checked.",
  },
  {
    q: "Are training courses available now?",
    a: "Each course is marked as available, upcoming or partner-delivered. Today most are upcoming. Register your interest and we'll contact you when a batch opens near you.",
  },
  {
    q: "Is my data safe?",
    a: "We collect only what's needed to verify and match: name, mobile number, ID for verification, and work details. Data is handled in line with the DPDP Act, 2023. ID documents are used for verification and not shown to employers; employers see that the check passed.",
  },
  {
    q: "What does it cost employers?",
    a: "Your first job posting is free. After that, choose a plan (Starter ₹900 or Growth ₹3,000 per 3 months, Business ₹6,902 per year, plus GST; ₹1,062, ₹3,540 and ₹8,144 including GST) or pay a one-time fee per confirmed hire. Enterprise and bulk RFQ requirements are quoted separately. See the pricing page for details.",
  },
];

/** Ways a worker can join. Status says what is live today. */
export const JOIN_WAYS: { t: string; d: string; status: string }[] = [
  { t: "Register online in 60 seconds", d: "Tell us what work you do, where you want to work and how far, your experience, then confirm your mobile with an OTP.", status: "Available" },
  { t: "Assisted registration", d: "Registration camps and partner centres help workers who are not comfortable registering alone.", status: "Partner-delivered" },
  { t: "WhatsApp & voice registration", d: "Register by sending a WhatsApp message or answering a short voice call.", status: "Upcoming" },
  { t: "Refer a worker", d: "Know a good worker? Refer them and help them get found.", status: "Upcoming" },
  { t: "Free skill check", d: "A short check that helps employers trust your skills.", status: "Upcoming" },
  { t: "Your language", d: "Hindi, Gujarati and more regional languages are planned.", status: "Upcoming" },
];

export const inr = (n: number) => n.toLocaleString("en-IN");
