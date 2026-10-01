-- BlueCollar MVP schema.
-- Money is stored in paise (integer). Fees are exclusive of GST.

-- ───────────── Enums ─────────────
create type user_role as enum ('worker', 'employer', 'admin');
create type skill_level as enum ('unskilled', 'semi_skilled', 'skilled', 'operator', 'mixed');
create type review_status as enum ('pending', 'approved', 'rejected');
create type check_status as enum ('not_started', 'pending', 'passed', 'failed');
create type experience_band as enum ('fresher', '1_3', '3_plus');
create type document_kind as enum ('id_proof', 'driving_licence', 'other');
create type job_status as enum ('open', 'paused', 'filled', 'closed');
create type job_urgency as enum ('immediate', 'this_week', 'flexible');
create type application_status as enum ('applied', 'rejected', 'withdrawn', 'hired');
create type hire_status as enum ('offered', 'accepted', 'declined', 'confirmed', 'cancelled');
create type deployment_status as enum ('active', 'ended', 'replaced');
create type replacement_status as enum ('open', 'fulfilled', 'cancelled');
create type payment_method as enum ('upi', 'bank_transfer', 'other');
create type ledger_kind as enum ('topup', 'bonus', 'unlock', 'success_fee', 'deployment_fee', 'adjustment', 'reversal');
create type charge_status as enum ('charged', 'failed');
create type dispute_status as enum ('open', 'in_review', 'resolved', 'closed');

-- ───────────── People ─────────────
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role user_role not null,
  phone text,
  locale text not null default 'en' check (locale in ('en', 'hi')),
  created_at timestamptz not null default now()
);

create table workers (
  id uuid primary key references profiles (id) on delete cascade,
  full_name text not null,
  city text not null,
  experience experience_band not null,
  available boolean not null default true,
  photo_path text,
  voice_note_path text,
  -- Set by admin during verification, never by the worker.
  id_check check_status not null default 'not_started',
  skill_check check_status not null default 'not_started',
  reference_check check_status not null default 'not_started',
  status review_status not null default 'pending',
  rating_avg numeric(3, 2),
  rating_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table employers (
  id uuid primary key references profiles (id) on delete cascade,
  company_name text not null,
  contact_person text not null,
  email text,
  company_type text,
  gst_pan text,
  city text not null,
  -- Set by admin.
  status review_status not null default 'pending',
  rating_avg numeric(3, 2),
  rating_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- ───────────── Taxonomy ─────────────
create table sectors (
  id serial primary key,
  name text not null unique
);

create table subcategories (
  id serial primary key,
  sector_id integer not null references sectors (id) on delete cascade,
  name text not null,
  unique (sector_id, name)
);

create table roles (
  id serial primary key,
  sector_id integer not null references sectors (id) on delete cascade,
  subcategory_id integer references subcategories (id) on delete set null,
  name text not null,
  skill_level skill_level not null,
  -- Launch roles (Drivers + Warehouse) are shown first and marketed at launch.
  is_launch boolean not null default false,
  unique (sector_id, name)
);

create table worker_roles (
  worker_id uuid not null references workers (id) on delete cascade,
  role_id integer not null references roles (id) on delete cascade,
  primary key (worker_id, role_id)
);

create table worker_documents (
  id uuid primary key default gen_random_uuid(),
  worker_id uuid not null references workers (id) on delete cascade,
  kind document_kind not null,
  storage_path text not null,
  status review_status not null default 'pending',
  reviewed_by uuid references profiles (id),
  reviewed_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);

-- ───────────── Jobs and hiring ─────────────
create table jobs (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references employers (id) on delete cascade,
  role_id integer not null references roles (id),
  quantity integer not null check (quantity > 0),
  duration_months integer check (duration_months > 0),
  urgency job_urgency not null default 'flexible',
  city text not null,
  wage_min integer check (wage_min >= 0),
  wage_max integer check (wage_max >= wage_min),
  description text,
  status job_status not null default 'open',
  created_at timestamptz not null default now()
);
create index jobs_feed_idx on jobs (status, city, role_id);

create table applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs (id) on delete cascade,
  worker_id uuid not null references workers (id) on delete cascade,
  status application_status not null default 'applied',
  created_at timestamptz not null default now(),
  unique (job_id, worker_id)
);
create index applications_worker_idx on applications (worker_id);

-- ───────────── Wallet ─────────────
-- Append-only. Balance = sum(amount_paise). Positive credits, negative debits.
create table wallet_ledger (
  id bigserial primary key,
  employer_id uuid not null references employers (id),
  amount_paise bigint not null check (amount_paise <> 0),
  kind ledger_kind not null,
  note text,
  ref_type text,
  ref_id text,
  reverses_id bigint unique references wallet_ledger (id),
  created_by uuid references profiles (id),
  created_at timestamptz not null default now()
);
create index wallet_ledger_employer_idx on wallet_ledger (employer_id, id);

-- An employer's statement that they paid by UPI / bank transfer. Admin
-- approves it after checking the bank statement, which credits the wallet.
create table payment_claims (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references employers (id),
  amount_paise bigint not null check (amount_paise > 0),
  method payment_method not null,
  utr text not null,
  paid_on date not null,
  screenshot_path text,
  status review_status not null default 'pending',
  submitted_by uuid references profiles (id),
  reviewed_by uuid references profiles (id),
  reviewed_at timestamptz,
  reject_reason text,
  ledger_id bigint references wallet_ledger (id),
  created_at timestamptz not null default now()
);
-- A bank reference can back at most one live claim. Rejected claims free it
-- up so a mistyped claim can be resubmitted.
create unique index payment_claims_utr_live_idx
  on payment_claims (upper(utr)) where status <> 'rejected';

create table unlocks (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references employers (id),
  worker_id uuid not null references workers (id),
  job_id uuid references jobs (id) on delete set null,
  price_paise bigint not null,
  ledger_id bigint references wallet_ledger (id),
  created_at timestamptz not null default now(),
  unique (employer_id, worker_id)
);

create table hires (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references applications (id),
  job_id uuid not null references jobs (id),
  employer_id uuid not null references employers (id),
  worker_id uuid not null references workers (id),
  status hire_status not null default 'offered',
  success_fee_paise bigint,
  ledger_id bigint references wallet_ledger (id),
  offered_at timestamptz not null default now(),
  responded_at timestamptz,
  confirmed_at timestamptz
);

create table deployments (
  id uuid primary key default gen_random_uuid(),
  hire_id uuid not null unique references hires (id),
  employer_id uuid not null references employers (id),
  worker_id uuid not null references workers (id),
  role_id integer not null references roles (id),
  start_date date not null,
  end_date date,
  monthly_fee_paise bigint not null,
  next_charge_on date not null,
  status deployment_status not null default 'active'
);
create index deployments_billing_idx on deployments (status, next_charge_on);

create table deployment_charges (
  id uuid primary key default gen_random_uuid(),
  deployment_id uuid not null references deployments (id),
  period_start date not null,
  amount_paise bigint not null,
  status charge_status not null,
  ledger_id bigint references wallet_ledger (id),
  created_at timestamptz not null default now(),
  unique (deployment_id, period_start)
);

create table invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  employer_id uuid not null references employers (id),
  ledger_id bigint not null unique references wallet_ledger (id),
  description text not null,
  fee_paise bigint not null,
  gst_paise bigint not null,
  issued_at timestamptz not null default now()
);
create sequence invoice_number_seq;

-- ───────────── Deployment tools ─────────────
create table attendance (
  id uuid primary key default gen_random_uuid(),
  deployment_id uuid not null references deployments (id) on delete cascade,
  day date not null,
  check_in_at timestamptz,
  check_out_at timestamptz,
  lat double precision,
  lng double precision,
  unique (deployment_id, day)
);

create table replacement_requests (
  id uuid primary key default gen_random_uuid(),
  deployment_id uuid not null references deployments (id),
  reason text not null,
  status replacement_status not null default 'open',
  sla_due_at timestamptz not null,
  fulfilled_at timestamptz,
  new_deployment_id uuid references deployments (id),
  created_at timestamptz not null default now()
);

create table ratings (
  id uuid primary key default gen_random_uuid(),
  deployment_id uuid not null references deployments (id),
  rater_role user_role not null check (rater_role in ('worker', 'employer')),
  stars integer not null check (stars between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (deployment_id, rater_role)
);

create table disputes (
  id uuid primary key default gen_random_uuid(),
  raised_by uuid not null references profiles (id),
  deployment_id uuid references deployments (id),
  subject text not null,
  body text not null,
  status dispute_status not null default 'open',
  resolution text,
  created_at timestamptz not null default now()
);

create table dispute_messages (
  id uuid primary key default gen_random_uuid(),
  dispute_id uuid not null references disputes (id) on delete cascade,
  author_id uuid not null references profiles (id),
  body text not null,
  created_at timestamptz not null default now()
);

-- ───────────── Configuration ─────────────
create table pricing_rules (
  skill_level skill_level primary key,
  unlock_paise bigint not null check (unlock_paise >= 0),
  success_fee_paise bigint not null check (success_fee_paise >= 0),
  monthly_fee_paise bigint not null check (monthly_fee_paise >= 0)
);

-- Key/value settings: pricing multipliers, GST rate, UPI and bank details,
-- credit packs, replacement SLA hours.
create table platform_settings (
  key text primary key,
  value jsonb not null,
  -- Public settings (how to pay) are readable without logging in.
  is_public boolean not null default false
);

-- ───────────── Records ─────────────
create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  sender_type text,
  message text not null,
  created_at timestamptz not null default now()
);

-- DPDP: what each user agreed to, and when.
create table consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  document text not null,
  version text not null,
  accepted_at timestamptz not null default now()
);

create table audit_log (
  id bigserial primary key,
  actor uuid,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb,
  at timestamptz not null default now()
);
