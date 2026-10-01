import "server-only";

import { createClient } from "@/lib/supabase/server";

export type PaymentDetails = {
  upi_id: string;
  payee_name: string;
  bank_name: string;
  account_number: string;
  ifsc: string;
};
export type CreditPack = { pay_paise: number; credit_paise: number };

const EMPTY_PAYMENT_DETAILS: PaymentDetails = { upi_id: "", payee_name: "", bank_name: "", account_number: "", ifsc: "" };

/** Seed values look like "[UPI ID]"; treat those as not filled in yet. */
export const isPlaceholder = (v: string) => v.trim() === "" || v.includes("[");

export async function getPaymentSettings(): Promise<{ details: PaymentDetails; packs: CreditPack[]; gstRate: number }> {
  const supabase = await createClient();
  const { data } = await supabase.from("platform_settings").select("key, value").in("key", ["payment_details", "credit_packs", "gst_rate"]);
  const get = (key: string) => data?.find((r) => r.key === key)?.value;

  return {
    details: { ...EMPTY_PAYMENT_DETAILS, ...((get("payment_details") as Partial<PaymentDetails>) ?? {}) },
    packs: (get("credit_packs") as CreditPack[]) ?? [],
    gstRate: Number(get("gst_rate") ?? 0),
  };
}
