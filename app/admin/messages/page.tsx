import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Contact messages" };

export default async function ContactMessagesPage() {
  await requireRole("admin");
  const supabase = await createClient();
  const { data: messages } = await supabase
    .from("contact_messages")
    .select("id, name, email, phone, sender_type, message, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">CONTACT FORM &amp; ENQUIRIES</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          Messages
        </h1>
      </div>

      {(messages ?? []).length === 0 && <p className="body-lg">No messages yet.</p>}

      {(messages ?? []).map((m) => (
        <article key={m.id} className="panel admin-card">
          <header className="admin-card-head">
            <div>
              <h2 className="panel-title" style={{ margin: 0 }}>
                {m.name}
              </h2>
              <div className="admin-meta">
                <a href={`mailto:${m.email}`}>{m.email}</a>
                {m.phone && (
                  <>
                    {" "}
                    · <a href={`tel:${m.phone}`}>{m.phone}</a>
                  </>
                )}
                {m.sender_type && <> · <span className="pill pill-muted">{m.sender_type}</span></>}
              </div>
            </div>
            <span className="admin-meta">
              {new Date(m.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
            </span>
          </header>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{m.message}</p>
        </article>
      ))}
    </div>
  );
}
