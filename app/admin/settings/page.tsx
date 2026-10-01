import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/dal";
import { getPaymentSettings } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";
import { PaymentDetailsForm, PricingForm } from "./SettingsForms";

export const metadata: Metadata = { title: "Settings" };

const LEVELS: [string, string][] = [
  ["unskilled", "Unskilled (loaders, helpers)"],
  ["semi_skilled", "Semi-skilled (LMV drivers, security)"],
  ["skilled", "Skilled trades"],
  ["operator", "Heavy drivers / operators"],
  ["mixed", "Other / mixed"],
];

export default async function SettingsPage() {
  await requireRole("admin");
  const supabase = await createClient();
  const [{ details, gstRate }, { data: rules }] = await Promise.all([
    getPaymentSettings(),
    supabase.from("pricing_rules").select("skill_level, unlock_paise, success_fee_paise, monthly_fee_paise"),
  ]);

  const prices = LEVELS.map(([level, label]) => {
    const r = rules?.find((x) => x.skill_level === level);
    return {
      level,
      label,
      unlock: Number(r?.unlock_paise ?? 0) / 100,
      success: Number(r?.success_fee_paise ?? 0) / 100,
      monthly: Number(r?.monthly_fee_paise ?? 0) / 100,
    };
  });

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack" style={{ gap: 8 }}>
        <div className="eyebrow">SETTINGS</div>
        <h1 className="form-h1" style={{ fontSize: "clamp(28px,5vw,40px)" }}>
          Settings
        </h1>
        <p className="body-lg">Every change here is recorded with who made it.</p>
      </div>

      <section className="panel">
        <h2 className="panel-title">Where employers pay</h2>
        <p className="admin-meta">Shown on every employer&apos;s Add money screen, with a UPI QR code. Double-check before saving.</p>
        <PaymentDetailsForm details={details} />
      </section>

      <section className="panel">
        <h2 className="panel-title">Fees</h2>
        <p className="admin-meta">
          Whole rupees, before GST. GST of {Math.round(gstRate * 100)}% is added on top when the wallet is charged.
        </p>
        <PricingForm prices={prices} />
      </section>
    </div>
  );
}
