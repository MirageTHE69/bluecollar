/** Content for the ecosystem pages: skills, RFQs, verification, franchise, institutions, about. */

export const COURSE_FAMILIES = [
  { t: "Basic industrial skills", d: "Fitter, electrician, welder, machine operator" },
  { t: "Advanced manufacturing", d: "CNC, robotics, PLC, mechatronics" },
  { t: "Future technology", d: "IIoT, machine vision, digital manufacturing" },
  { t: "EV technology", d: "Battery systems, EV diagnostics, charging" },
  { t: "Renewable energy", d: "Solar, battery storage, energy maintenance" },
  { t: "Logistics", d: "Forklift, inventory, warehouse automation" },
  { t: "Food industry", d: "Processing, packaging, quality support" },
  { t: "Building services", d: "HVAC, refrigeration, plumbing" },
  { t: "Service sector", d: "Hospitality, retail, facility management" },
];

/** What every course page states before anyone enrols. */
export const COURSE_PAGE_ITEMS = [
  "Course overview",
  "Who can apply",
  "Minimum educational qualification",
  "Course duration",
  "Practical training hours",
  "Machines and tools used",
  "Learning outcomes",
  "Assessment method",
  "Certification and awarding body",
  "Job roles it prepares you for",
  "Course fee and financial support",
  "Training centre location",
  "Enrolment form",
];

export const INSTITUTE_BENEFITS = [
  "Student employment connections",
  "Industry-oriented supplementary courses",
  "Employer-sponsored training",
  "Practical skill assessments",
  "Internship opportunities",
  "Training centre partnerships",
];

export const INSTITUTION_SERVICES = [
  { t: "Internship postings", d: "Publish internships employers can fill from your students." },
  { t: "Apprentice opportunities", d: "Connect trainees with apprenticeship places." },
  { t: "Campus placement drives", d: "Organised drives with verified employers." },
  { t: "Industry visits", d: "Plant and site visits arranged with partner employers." },
  { t: "Employer-sponsored programmes", d: "Courses designed and funded around real vacancies." },
  { t: "Student registration", d: "Students build their own skill profiles." },
  { t: "Bulk profile upload", d: "Register a full batch at once." },
  { t: "Placement tracking", d: "See who was placed, where and in which role." },
];

export const PARTNER_TYPES = [
  { t: "Colleges", d: "Engineering, polytechnic and food technology colleges." },
  { t: "ITIs", d: "Government and private industrial training institutes." },
  { t: "Training institutes", d: "Vocational centres and private academies." },
  { t: "Employers", d: "Companies that sponsor or co-design training batches." },
  { t: "CSR partners", d: "Fund skilling for communities that need it most." },
  { t: "Recruitment partners", d: "Verified agencies and contractors that respond to RFQs." },
];

export const RFQ_STEPS = [
  { n: "01", t: "Raise the RFQ", d: "Roles, headcount, location, shifts, duration and engagement type, in one form." },
  { n: "02", t: "We verify and structure it", d: "Your company is verified and the requirement is confirmed before it is shared." },
  { n: "03", t: "Partners quote", d: "Eligible, verified recruitment partners and contractors submit quotations." },
  { n: "04", t: "Compare and award", d: "Compare like-for-like quotes and award the work to the partner you choose." },
  { n: "05", t: "Deploy and track", d: "Deployment, replacements and attendance tracked against the agreed terms." },
];

export const RFQ_QUOTE_ITEMS = [
  "Worker availability",
  "Number of candidates",
  "Qualification and experience",
  "Monthly wage expectations",
  "Recruitment or service fee",
  "Statutory employment-cost assumptions",
  "Deployment timeline",
  "Replacement terms",
  "Accommodation and transport, if included",
];

export const JOB_VS_RFQ = [
  { k: "Best for", old: "One vacancy, or a few people.", neu: "10, 50, 100 or 500+ workers." },
  { k: "Scope", old: "A single role in a single location.", neu: "Several roles, locations or shifts at once." },
  { k: "Who responds", old: "Individual verified workers apply.", neu: "Verified recruitment partners and contractors quote." },
  { k: "Pricing", old: "First posting free, then a plan or per-hire fee.", neu: "Quoted per requirement; you compare and award." },
];

/** The Workforce Passport record, with an example worker. */
export const PASSPORT_RECORD: [string, string][] = [
  ["Worker ID", "BC-IND-GJ-AHM-000124"],
  ["Trade", "Welder"],
  ["Experience", "8 years"],
  ["Location", "Ahmedabad"],
  ["Availability", "Available immediately"],
  ["Skills", "ARC/MIG welding, fabrication, cutting"],
  ["Mobile", "Verified ✓"],
  ["Experience check", "Verified ✓"],
  ["Skill assessment", "Pending"],
  ["Employment history", "Shared only with the worker's consent"],
];

/** Six verification levels. "Bluecoller Certified" is shown only after a real assessment. */
export const VERIFICATION_LABELS = [
  { t: "Mobile verified", d: "Mobile number confirmed with an OTP. Free for every worker." },
  { t: "Identity / document verified", d: "Government ID or trade document checked and matched to the worker." },
  { t: "Experience verified", d: "Declared experience confirmed with past employers, contractors or records." },
  { t: "Skill assessed", d: "A practical or oral assessment, scored and dated." },
  { t: "Employer verified", d: "A past or current employer has confirmed the worker's work on Bluecoller." },
  { t: "Bluecoller Certified", d: "Awarded only when the worker has actually passed a Bluecoller assessment." },
];

/** Bluecoller Registration Partner programme. */
export const REGISTRATION_PARTNERS = [
  "Common Service Centres (CSCs)",
  "NGOs and self-help groups",
  "ITIs and polytechnics",
  "Skill training centres",
  "Labour contractors",
  "Community and trade associations",
];

export const FRANCHISE_FORMATS = [
  {
    t: "Community Skill Point",
    invest: "₹2–4 lakh",
    d: "Entry-level skills, workplace readiness, basic digital skills and partner-delivered training.",
    icon: "M3.5 10.5L12 4l8.5 6.5 M5.5 9v11h13V9 M10 20v-5.5h4V20",
  },
  {
    t: "Industrial Skill Centre",
    invest: "₹8–15 lakh",
    d: "Electrical, mechanical, fabrication, automation fundamentals and industrial trades.",
    icon: "M3 20V10l5 3v-3l5 3v-3l5 3V4h3v16z",
  },
  {
    t: "Advanced Trade Academy",
    invest: "₹20–40 lakh or more",
    d: "Robotics, CNC, EV systems, advanced automation and specialist technologies.",
    icon: "M4 20.5h8 M8 20.5v-4 M8 16.5l5-6.5 M13 10l5 2.5 M8 16.5a1.5 1.5 0 1 0 0-.01 M13 10a1.5 1.5 0 1 0 0-.01 M18 12.5l2-2 M18 12.5l1 2.5",
  },
];

export const ENGINES = [
  { t: "Employment Exchange", d: "Jobs, hiring, recruitment and workforce RFQs." },
  { t: "Skill Development Network", d: "Training, assessments, technology courses and franchise centres." },
  { t: "Workforce Intelligence", d: "Verification, skills data, demand mapping and employer insights." },
];

export const ROADMAP = [
  {
    phase: "Phase 1",
    state: "Live now",
    items: ["Home and job listings", "Worker registration", "Employer registration", "Categories", "Verification", "Published pricing"],
  },
  {
    phase: "Phase 2",
    state: "Building next",
    items: ["Bulk workforce RFQs", "Partner registration", "Skill development", "Institution partnerships"],
  },
  {
    phase: "Phase 3",
    state: "Scaling nationally",
    items: ["Franchise portal", "Workforce Passport", "Training management", "Assessments", "Workforce analytics"],
  },
];
