/**
 * Business enquiry forms (Workforce RFQ, franchise, institutions, training, partners).
 * One spec drives both the form on the page and the server-side checks in
 * app/actions/enquiry.ts. Submissions are saved to contact_messages, which the
 * admin reads under Admin → Messages, with the form's `senderType` as the label.
 */
import { INDUSTRIES } from "@/lib/industries";
import { COURSE_FAMILIES } from "@/lib/site-content";

export type EnquiryField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "number" | "date" | "select" | "textarea";
  options?: string[];
  required?: boolean;
  /** Spans the full row instead of half. */
  wide?: boolean;
  hint?: string;
};

export type EnquiryForm = {
  senderType: string;
  submit: string;
  done: string;
  fields: EnquiryField[];
};

const INDUSTRY_OPTIONS = INDUSTRIES.map((i) => i.t);

const contact = (orgLabel?: string): EnquiryField[] => [
  { name: "name", label: "Contact person", type: "text", required: true },
  ...(orgLabel ? [{ name: "org", label: orgLabel, type: "text" as const, required: true }] : []),
  { name: "phone", label: "Mobile number", type: "tel", required: true },
  { name: "email", label: "Email", type: "email", required: true },
];

export const ENQUIRY_FORMS = {
  rfq: {
    senderType: "Workforce RFQ",
    submit: "Submit Workforce RFQ",
    done: "Your RFQ has been received. Our team will verify your company and confirm the requirement with you before any partner sees it.",
    fields: [
      ...contact("Company name"),
      { name: "designation", label: "Designation", type: "text" },
      { name: "industry", label: "Industry", type: "select", options: INDUSTRY_OPTIONS, required: true },
      { name: "location", label: "Work location (city, state)", type: "text", required: true },
      { name: "roles", label: "Required job roles", type: "text", required: true, wide: true, hint: "For example: 40 pickers, 10 forklift operators, 2 supervisors" },
      { name: "quantity", label: "Total number of workers", type: "number", required: true },
      { name: "duration", label: "Requirement duration", type: "select", options: ["Under 1 month", "1–3 months", "3–6 months", "6–12 months", "Over 12 months", "Permanent"], required: true },
      { name: "start", label: "Expected deployment date", type: "date" },
      { name: "shift", label: "Shift requirement", type: "select", options: ["Day", "Night", "Rotational", "General", "Mixed"] },
      { name: "engagement", label: "Engagement type", type: "select", options: ["Direct recruitment (workers on your payroll)", "Contract staffing (on a contractor's payroll)", "Not sure yet"], required: true },
      { name: "budget", label: "Indicative budget per worker (optional)", type: "text", hint: "Monthly, in ₹" },
      { name: "skills", label: "Skills and qualifications required", type: "textarea", wide: true },
      { name: "notes", label: "Additional requirements", type: "textarea", wide: true, hint: "Accommodation, transport, safety gear, languages…" },
    ],
  },
  partner: {
    senderType: "Recruitment Partner",
    submit: "Register as a partner",
    done: "Thanks. We'll call you to verify your organisation and licences before you can receive RFQs.",
    fields: [
      ...contact("Organisation name"),
      { name: "type", label: "Organisation type", type: "select", options: ["Recruitment agency", "Manpower contractor", "Workforce supplier", "Other"], required: true },
      { name: "location", label: "City and state", type: "text", required: true },
      { name: "licence", label: "Contract labour licence held?", type: "select", options: ["Yes", "No", "Applied"], required: true },
      { name: "industries", label: "Industries you supply", type: "text", wide: true },
      { name: "notes", label: "Typical deployment size and coverage", type: "textarea", wide: true },
    ],
  },
  franchise: {
    senderType: "Franchise",
    submit: "Apply for franchise",
    done: "Thank you. Our partnerships team will call you to discuss formats, location and next steps.",
    fields: [
      { name: "name", label: "Applicant name", type: "text", required: true },
      { name: "org", label: "Organisation name", type: "text" },
      { name: "phone", label: "Mobile number", type: "tel", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "location", label: "State and city", type: "text", required: true },
      { name: "format", label: "Preferred franchise format", type: "select", options: ["Community Skill Point", "Industrial Skill Centre", "Advanced Trade Academy", "Not sure yet"], required: true },
      { name: "investment", label: "Investment capacity", type: "select", options: ["Under ₹4 lakh", "₹4–15 lakh", "₹15–40 lakh", "Above ₹40 lakh"], required: true },
      { name: "premises", label: "Available premises", type: "select", options: ["Own premises", "Rented premises", "Not yet"] },
      { name: "experience", label: "Existing training experience", type: "textarea", wide: true },
      { name: "industry", label: "Local industry relationships", type: "textarea", wide: true },
      { name: "courses", label: "Proposed courses", type: "text", wide: true },
    ],
  },
  institution: {
    senderType: "Institution",
    submit: "Partner with BlueCollar",
    done: "Thank you. We'll be in touch to understand your students, courses and placement needs.",
    fields: [
      ...contact("Institution name"),
      { name: "type", label: "Institution type", type: "select", options: ["ITI", "Polytechnic", "Engineering college", "Food technology college", "Vocational training institute", "Private academy", "Employer", "CSR partner", "Other"], required: true },
      { name: "location", label: "City and state", type: "text", required: true },
      { name: "interest", label: "Interested in", type: "select", options: ["Placements & campus drives", "Internships & apprenticeships", "Supplementary courses", "Skill assessments", "Employer-sponsored training", "Training centre partnership", "All of the above"], required: true },
      { name: "students", label: "Students per year (approx.)", type: "number" },
      { name: "notes", label: "Trades or courses offered", type: "textarea", wide: true },
    ],
  },
  training: {
    senderType: "Training",
    submit: "Register interest",
    done: "Thanks. We'll contact you when a batch opens near you.",
    fields: [
      { name: "name", label: "Your name", type: "text", required: true },
      { name: "phone", label: "Mobile number", type: "tel", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "location", label: "City and state", type: "text", required: true },
      { name: "course", label: "Course family", type: "select", options: COURSE_FAMILIES.map((c) => c.t), required: true },
      { name: "notes", label: "Education and experience", type: "textarea", wide: true, hint: "For example: 10th pass, ITI Fitter, 2 years in a factory" },
    ],
  },
} satisfies Record<string, EnquiryForm>;

export type EnquiryKind = keyof typeof ENQUIRY_FORMS;

export const isEnquiryKind = (k: string): k is EnquiryKind => Object.hasOwn(ENQUIRY_FORMS, k);
