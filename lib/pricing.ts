import type { SkillLevel } from "./taxonomy";

/** All money is in paise. Fees are exclusive of GST. */
export type PricingRule = {
  unlockPaise: number;
  successFeePaise: number;
  monthlyFeePaise: number;
};

export type Urgency = "immediate" | "this_week" | "flexible";

export type Multipliers = {
  /** State demand multiplier, 1.0–1.5. */
  demand: number;
  /** Urgency multiplier, 1.2–1.4 for urgent jobs. */
  urgency: Record<Urgency, number>;
  /** Volume discount factors, 0.8–0.9, by minimum quantity hired on the job. */
  volume: { minQuantity: number; factor: number }[];
};

/** Placeholder launch figures (rupees), from the brief's fee bands. Admin-editable in the database. */
export const DEFAULT_RULES_RUPEES: Record<SkillLevel, { unlock: number; successFee: number; monthlyFee: number }> = {
  unskilled: { unlock: 49, successFee: 750, monthlyFee: 100 },
  semi_skilled: { unlock: 99, successFee: 2500, monthlyFee: 200 },
  skilled: { unlock: 149, successFee: 5000, monthlyFee: 250 },
  operator: { unlock: 199, successFee: 6000, monthlyFee: 300 },
  mixed: { unlock: 99, successFee: 2500, monthlyFee: 200 },
};

export const DEFAULT_MULTIPLIERS: Multipliers = {
  demand: 1.0,
  urgency: { immediate: 1.4, this_week: 1.2, flexible: 1.0 },
  volume: [
    { minQuantity: 10, factor: 0.8 },
    { minQuantity: 5, factor: 0.9 },
  ],
};

export const DEFAULT_GST_RATE = 0.18;

export const rupees = (n: number) => Math.round(n * 100);

/** The discount factor for the largest volume tier the quantity reaches (1 if none). */
export function volumeFactor(quantity: number, m: Multipliers = DEFAULT_MULTIPLIERS): number {
  const tier = [...m.volume].sort((a, b) => b.minQuantity - a.minQuantity).find((t) => quantity >= t.minQuantity);
  return tier ? tier.factor : 1;
}

/**
 * Success fee per confirmed hire:
 *   base × demand × urgency × volume discount, rounded to the nearest ₹10.
 */
export function successFeePaise(
  rule: PricingRule,
  job: { urgency: Urgency; quantity: number },
  m: Multipliers = DEFAULT_MULTIPLIERS,
): number {
  const raw = rule.successFeePaise * m.demand * m.urgency[job.urgency] * volumeFactor(job.quantity, m);
  return Math.round(raw / 1000) * 1000;
}

/** Splits a fee into what is charged to the wallet: fee + GST. */
export function withGst(feePaise: number, gstRate: number = DEFAULT_GST_RATE) {
  const gstPaise = Math.round(feePaise * gstRate);
  return { feePaise, gstPaise, totalPaise: feePaise + gstPaise };
}

/** 123456 paise → "₹1,234.56"; whole rupees drop the decimals. */
export function formatInr(paise: number): string {
  const whole = paise % 100 === 0;
  return (
    "₹" +
    (paise / 100).toLocaleString("en-IN", {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}
