import { describe, expect, it } from "vitest";
import {
  DEFAULT_MULTIPLIERS,
  DEFAULT_RULES_RUPEES,
  formatInr,
  rupees,
  successFeePaise,
  volumeFactor,
  withGst,
  type PricingRule,
} from "./pricing";

const rule = (level: keyof typeof DEFAULT_RULES_RUPEES): PricingRule => ({
  unlockPaise: rupees(DEFAULT_RULES_RUPEES[level].unlock),
  successFeePaise: rupees(DEFAULT_RULES_RUPEES[level].successFee),
  monthlyFeePaise: rupees(DEFAULT_RULES_RUPEES[level].monthlyFee),
});

describe("default fee bands match the brief", () => {
  const bands = {
    unskilled: [500, 1000],
    semi_skilled: [1500, 5000],
    skilled: [3000, 10000],
    operator: [4000, 15000],
  } as const;

  for (const [level, [lo, hi]] of Object.entries(bands)) {
    it(`${level} base success fee is within ₹${lo}–₹${hi}`, () => {
      const fee = DEFAULT_RULES_RUPEES[level as keyof typeof bands].successFee;
      expect(fee).toBeGreaterThanOrEqual(lo);
      expect(fee).toBeLessThanOrEqual(hi);
    });
  }

  it("unlock fees are within ₹49–₹199 and monthly fees within ₹100–₹300", () => {
    for (const r of Object.values(DEFAULT_RULES_RUPEES)) {
      expect(r.unlock).toBeGreaterThanOrEqual(49);
      expect(r.unlock).toBeLessThanOrEqual(199);
      expect(r.monthlyFee).toBeGreaterThanOrEqual(100);
      expect(r.monthlyFee).toBeLessThanOrEqual(300);
    }
  });
});

describe("successFeePaise", () => {
  it("is the base fee for a single, non-urgent hire", () => {
    expect(successFeePaise(rule("semi_skilled"), { urgency: "flexible", quantity: 1 })).toBe(rupees(2500));
  });

  it("applies the urgency multiplier", () => {
    expect(successFeePaise(rule("semi_skilled"), { urgency: "this_week", quantity: 1 })).toBe(rupees(3000));
    expect(successFeePaise(rule("semi_skilled"), { urgency: "immediate", quantity: 1 })).toBe(rupees(3500));
  });

  it("applies the volume discount as a multiplier", () => {
    expect(successFeePaise(rule("operator"), { urgency: "flexible", quantity: 5 })).toBe(rupees(5400));
    expect(successFeePaise(rule("operator"), { urgency: "flexible", quantity: 10 })).toBe(rupees(4800));
  });

  it("combines demand, urgency and volume", () => {
    const m = { ...DEFAULT_MULTIPLIERS, demand: 1.5 };
    // 2500 × 1.5 × 1.4 × 0.9 = 4725 → nearest ₹10
    expect(successFeePaise(rule("semi_skilled"), { urgency: "immediate", quantity: 5 }, m)).toBe(rupees(4730));
  });

  it("rounds to the nearest ₹10", () => {
    // 750 × 1.2 × 0.9 = 810
    expect(successFeePaise(rule("unskilled"), { urgency: "this_week", quantity: 6 })).toBe(rupees(810));
    // 750 × 1.4 × 0.9 = 945 → 950
    expect(successFeePaise(rule("unskilled"), { urgency: "immediate", quantity: 6 })).toBe(rupees(950));
  });
});

describe("volumeFactor", () => {
  it("uses the largest tier reached, whatever order tiers are listed in", () => {
    const m = { ...DEFAULT_MULTIPLIERS, volume: [...DEFAULT_MULTIPLIERS.volume].reverse() };
    expect(volumeFactor(1, m)).toBe(1);
    expect(volumeFactor(4, m)).toBe(1);
    expect(volumeFactor(5, m)).toBe(0.9);
    expect(volumeFactor(9, m)).toBe(0.9);
    expect(volumeFactor(10, m)).toBe(0.8);
    expect(volumeFactor(50, m)).toBe(0.8);
  });
});

describe("withGst", () => {
  it("adds 18% GST on top of the fee", () => {
    expect(withGst(rupees(99))).toEqual({ feePaise: 9900, gstPaise: 1782, totalPaise: 11682 });
  });

  it("rounds GST to the nearest paisa", () => {
    expect(withGst(4999).gstPaise).toBe(900); // 899.82
  });
});

describe("formatInr", () => {
  it("uses Indian digit grouping and drops .00", () => {
    expect(formatInr(rupees(150000))).toBe("₹1,50,000");
    expect(formatInr(11682)).toBe("₹116.82");
  });
});
