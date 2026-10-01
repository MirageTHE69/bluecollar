import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

const STATUS = {
  pending: {
    title: "Your account is being reviewed.",
    body: "Our team checks every company before it can post jobs. We'll call you on your mobile number, usually within one working day.",
  },
  approved: {
    title: "Your account is approved.",
    body: "Job posting and candidate shortlists open here in the next release.",
  },
  rejected: {
    title: "We could not approve your account yet.",
    body: "Please contact our team so we can check your details again.",
  },
} as const;

export default async function EmployerHomePage() {
  const profile = await requireRole("employer");
  const supabase = await createClient();
  const { data: employer } = await supabase
    .from("employers")
    .select("company_name, contact_person, email, company_type, gst_pan, city, status")
    .eq("id", profile.id)
    .maybeSingle();

  if (!employer) {
    return <p className="body-lg">Something went wrong loading your company. Please log out and in again.</p>;
  }

  const status = employer.status as keyof typeof STATUS;
  const details: [string, string | null][] = [
    ["Contact person", employer.contact_person],
    ["Mobile", profile.phone],
    ["Email", employer.email],
    ["Company type", employer.company_type],
    ["GST / PAN", employer.gst_pan],
    ["City", employer.city],
  ];

  return (
    <div className="stack" style={{ gap: 28, maxWidth: 720 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">EMPLOYER DASHBOARD</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          {employer.company_name}
        </h1>
      </div>

      <section className={`panel status-${status}`} role="status">
        <div className="success-title">{STATUS[status].title}</div>
        <div className="success-body">{STATUS[status].body}</div>
      </section>

      <section className="panel">
        <h2 className="panel-title">Company details</h2>
        <ul className="rows">
          {details.map(([label, value]) => (
            <li key={label} className="row">
              <span>{label}</span>
              <span>{value || "—"}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
