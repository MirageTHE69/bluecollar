import type { Profile } from "@/lib/auth/dal";

/** Placeholder home for a role area until its screens are built. */
export default function AreaHome({ title, profile }: { title: string; profile: Profile }) {
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="eyebrow">SIGNED IN</div>
      <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
        {title}
      </h1>
      <p className="body-lg">
        Signed in as {profile.phone ?? profile.id}. Screens for this area arrive in the next milestones.
      </p>
    </div>
  );
}
