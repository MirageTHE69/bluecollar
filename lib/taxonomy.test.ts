import { describe, expect, it } from "vitest";
import raw from "../supabase/seed/taxonomy_seed.json";
import { cleanTaxonomy, titleCase } from "./taxonomy";

const roles = cleanTaxonomy(raw);

describe("cleanTaxonomy", () => {
  it("drops the four legend rows and keeps 148 roles in 17 sectors", () => {
    expect(raw).toHaveLength(152);
    expect(roles).toHaveLength(148);
    expect(new Set(roles.map((r) => r.sector)).size).toBe(17);
    expect(roles.some((r) => r.role.includes("**"))).toBe(false);
  });

  it("normalises every skill level", () => {
    const levels = new Set(roles.map((r) => r.skillLevel));
    expect([...levels].sort()).toEqual(["mixed", "operator", "semi_skilled", "skilled", "unskilled"]);
  });

  it("flags exactly the Drivers and Warehouse roles as launch roles", () => {
    const launch = roles.filter((r) => r.isLaunch);
    expect(launch).toHaveLength(10);
    expect(new Set(launch.map((r) => r.subcategory))).toEqual(new Set(["Drivers & Operators", "Warehouse Staff"]));
    expect(launch.map((r) => r.role)).toContain("Forklift operator");
    expect(launch.map((r) => r.role)).not.toContain("Bike delivery executive");
  });

  it("prices heavy-vehicle drivers in the operator band", () => {
    const level = (name: string) => roles.find((r) => r.role === name)?.skillLevel;
    expect(level("Heavy vehicle driver")).toBe("operator");
    expect(level("Trailer driver")).toBe("operator");
    expect(level("Light vehicle driver")).toBe("semi_skilled");
    expect(level("Crane operator")).toBe("operator");
  });

  it("has no duplicate role within a sector", () => {
    const keys = roles.map((r) => `${r.sector}|${r.role}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("rejects an unknown skill level instead of guessing", () => {
    expect(() => cleanTaxonomy([{ sector: "X", subcategory: null, role: "Y", skill_level: "Expert" }])).toThrow(
      /Unknown skill level/,
    );
  });
});

describe("titleCase", () => {
  it("handles brackets, hyphens and ampersands", () => {
    expect(titleCase("HEALTHCARE SUPPORT (NON-CLINICAL)")).toBe("Healthcare Support (Non-Clinical)");
    expect(titleCase("LOGISTICS, TRANSPORT & WAREHOUSING")).toBe("Logistics, Transport & Warehousing");
  });
});
