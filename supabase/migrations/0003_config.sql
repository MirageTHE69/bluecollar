-- Launch configuration. Every figure here is a placeholder that admins can
-- change later; amounts are paise, exclusive of GST.

insert into pricing_rules (skill_level, unlock_paise, success_fee_paise, monthly_fee_paise) values
  ('unskilled',     4900,  75000, 10000),
  ('semi_skilled',  9900, 250000, 20000),
  ('skilled',      14900, 500000, 25000),
  ('operator',     19900, 600000, 30000),
  ('mixed',         9900, 250000, 20000);

insert into platform_settings (key, value, is_public) values
  -- Success fee = base × demand × urgency × volume discount.
  ('pricing_multipliers', '{
     "demand": 1.0,
     "urgency": {"immediate": 1.4, "this_week": 1.2, "flexible": 1.0},
     "volume": [{"minQuantity": 10, "factor": 0.8}, {"minQuantity": 5, "factor": 0.9}]
   }', true),
  ('gst_rate', '0.18', true),
  -- Shown on the employer's "Add money" page. Replace before launch.
  ('payment_details', '{
     "upi_id": "[UPI ID]",
     "payee_name": "[Registered business name]",
     "bank_name": "[Bank name]",
     "account_number": "[Account number]",
     "ifsc": "[IFSC]"
   }', true),
  -- Pay `pay_paise`, get `credit_paise` in the wallet.
  ('credit_packs', '[
     {"pay_paise": 99900,  "credit_paise": 120000},
     {"pay_paise": 249900, "credit_paise": 320000},
     {"pay_paise": 499900, "credit_paise": 675000}
   ]', true),
  ('replacement_sla_hours', '72', true);
