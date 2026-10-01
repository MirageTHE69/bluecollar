import { describe, expect, it } from "vitest";
import { isEmail, normalizePhone } from "./validation";

describe("normalizePhone", () => {
  it("accepts the ways people type an Indian mobile number", () => {
    for (const input of ["9822000001", "+91 98220 00001", "09822000001", "919822000001", "98220-00001"]) {
      expect(normalizePhone(input), input).toBe("+919822000001");
    }
  });

  it("rejects anything else", () => {
    for (const input of ["", "12345", "5822000001", "98220000011", "abcdefghij", "+1 415 555 0100"]) {
      expect(normalizePhone(input), input).toBeNull();
    }
  });
});

describe("isEmail", () => {
  it("does a basic shape check", () => {
    expect(isEmail("a@b.co")).toBe(true);
    expect(isEmail("a@b")).toBe(false);
    expect(isEmail("a b@c.co")).toBe(false);
    expect(isEmail("")).toBe(false);
  });
});
