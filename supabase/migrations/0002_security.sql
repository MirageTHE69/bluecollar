-- Row-level security, guards and masked views.
--
-- Trust model:
--   * End users (JWT role `authenticated` / `anon`) only get what the policies
--     below allow.
--   * Admins are end users whose profile role is `admin`.
--   * The service-role key and direct database connections are trusted.
--   * Anything that moves money goes through SECURITY DEFINER functions
--     (later migrations); there are no write policies on those tables.

-- ───────────── Helpers ─────────────
create function public.jwt_role() returns text
language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '')
$$;

-- True for requests coming through the API with a user or anon key.
create function public.is_end_user() returns boolean
language sql stable as $$
  select public.jwt_role() in ('authenticated', 'anon')
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

-- Set (transaction-local) by our own SECURITY DEFINER functions so they can
-- change guarded columns on behalf of a user.
create function public.is_internal() returns boolean
language sql stable as $$
  select coalesce(current_setting('app.internal', true), '') = '1'
$$;

create function public.may_change_guarded() returns boolean
language sql stable as $$
  select not public.is_end_user() or public.is_admin() or public.is_internal()
$$;

create function public.worker_is_approved(p_worker uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from workers where id = p_worker and status = 'approved')
$$;

create function public.employer_is_approved(p_employer uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from employers where id = p_employer and status = 'approved')
$$;

create function public.job_is_open(p_job uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from jobs j join employers e on e.id = j.employer_id
    where j.id = p_job and j.status = 'open' and e.status = 'approved'
  )
$$;

create function public.owns_job(p_job uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from jobs where id = p_job and employer_id = auth.uid())
$$;

create function public.in_deployment(p_deployment uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from deployments
    where id = p_deployment and auth.uid() in (employer_id, worker_id)
  )
$$;

create function public.in_dispute(p_dispute uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from disputes where id = p_dispute and raised_by = auth.uid())
$$;

-- ───────────── Sign-up ─────────────
-- The only way an end user gets a profile. Role can be worker or employer,
-- never admin; admins are created with the service-role key.
create function public.register_profile(p_role user_role, p_locale text default 'en')
returns profiles
language plpgsql security definer set search_path = public as $$
declare
  v_profile profiles;
begin
  if auth.uid() is null then
    raise exception 'NOT_SIGNED_IN';
  end if;
  if p_role not in ('worker', 'employer') then
    raise exception 'ROLE_NOT_ALLOWED';
  end if;

  select * into v_profile from profiles where id = auth.uid();
  if found then
    return v_profile;
  end if;

  insert into profiles (id, role, phone, locale)
  select u.id, p_role, u.phone, p_locale from auth.users u where u.id = auth.uid()
  returning * into v_profile;
  return v_profile;
end;
$$;

-- ───────────── Guards ─────────────
create function public.guard_profiles() returns trigger
language plpgsql as $$
begin
  if not public.may_change_guarded()
     and (new.role, new.phone, new.id) is distinct from (old.role, old.phone, old.id) then
    raise exception 'PROTECTED_FIELD';
  end if;
  return new;
end;
$$;
create trigger guard_profiles before update on profiles
  for each row execute function public.guard_profiles();

create function public.guard_workers() returns trigger
language plpgsql as $$
begin
  if public.may_change_guarded() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.id_check := 'not_started';
    new.skill_check := 'not_started';
    new.reference_check := 'not_started';
    new.status := 'pending';
    new.rating_avg := null;
    new.rating_count := 0;
  elsif (new.id_check, new.skill_check, new.reference_check, new.status, new.rating_avg, new.rating_count)
        is distinct from
        (old.id_check, old.skill_check, old.reference_check, old.status, old.rating_avg, old.rating_count) then
    raise exception 'PROTECTED_FIELD';
  end if;
  return new;
end;
$$;
create trigger guard_workers before insert or update on workers
  for each row execute function public.guard_workers();

create function public.guard_employers() returns trigger
language plpgsql as $$
begin
  if public.may_change_guarded() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.rating_avg := null;
    new.rating_count := 0;
  elsif (new.status, new.rating_avg, new.rating_count)
        is distinct from (old.status, old.rating_avg, old.rating_count) then
    raise exception 'PROTECTED_FIELD';
  end if;
  return new;
end;
$$;
create trigger guard_employers before insert or update on employers
  for each row execute function public.guard_employers();

create function public.guard_worker_documents() returns trigger
language plpgsql as $$
begin
  if not public.may_change_guarded() then
    new.status := 'pending';
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.note := null;
  end if;
  return new;
end;
$$;
create trigger guard_worker_documents before insert on worker_documents
  for each row execute function public.guard_worker_documents();

-- The ledger and the audit log can never be edited or deleted, by anyone.
-- Mistakes are corrected with a reversal entry.
create function public.forbid_change() returns trigger
language plpgsql as $$
begin
  raise exception 'APPEND_ONLY: % rows cannot be changed', tg_table_name;
end;
$$;
create trigger wallet_ledger_append_only before update or delete on wallet_ledger
  for each row execute function public.forbid_change();
create trigger audit_log_append_only before update or delete on audit_log
  for each row execute function public.forbid_change();

-- ───────────── Row-level security ─────────────
alter table profiles enable row level security;
alter table workers enable row level security;
alter table employers enable row level security;
alter table sectors enable row level security;
alter table subcategories enable row level security;
alter table roles enable row level security;
alter table worker_roles enable row level security;
alter table worker_documents enable row level security;
alter table jobs enable row level security;
alter table applications enable row level security;
alter table wallet_ledger enable row level security;
alter table payment_claims enable row level security;
alter table unlocks enable row level security;
alter table hires enable row level security;
alter table deployments enable row level security;
alter table deployment_charges enable row level security;
alter table invoices enable row level security;
alter table attendance enable row level security;
alter table replacement_requests enable row level security;
alter table ratings enable row level security;
alter table disputes enable row level security;
alter table dispute_messages enable row level security;
alter table pricing_rules enable row level security;
alter table platform_settings enable row level security;
alter table contact_messages enable row level security;
alter table consents enable row level security;
alter table audit_log enable row level security;

-- Profiles: read and edit your own (role and phone are guarded).
create policy profiles_select on profiles for select
  using (id = auth.uid() or is_admin());
create policy profiles_update on profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

-- Workers: only the worker and admins see the full row. Employers see
-- workers through the `candidate_cards` view.
create policy workers_select on workers for select
  using (id = auth.uid() or is_admin());
create policy workers_insert on workers for insert
  with check (id = auth.uid());
create policy workers_update on workers for update
  using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());

create policy worker_roles_select on worker_roles for select
  using (worker_id = auth.uid() or is_admin());
create policy worker_roles_insert on worker_roles for insert
  with check (worker_id = auth.uid());
create policy worker_roles_delete on worker_roles for delete
  using (worker_id = auth.uid());

create policy worker_documents_select on worker_documents for select
  using (worker_id = auth.uid() or is_admin());
create policy worker_documents_insert on worker_documents for insert
  with check (worker_id = auth.uid());
create policy worker_documents_admin on worker_documents for update
  using (is_admin()) with check (is_admin());

-- Employers: only the employer and admins. Workers see jobs through the
-- `job_feed` view, which carries no employer identity.
create policy employers_select on employers for select
  using (id = auth.uid() or is_admin());
create policy employers_insert on employers for insert
  with check (id = auth.uid());
create policy employers_update on employers for update
  using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());

-- Taxonomy and prices are public; only admins change them.
create policy sectors_select on sectors for select using (true);
create policy subcategories_select on subcategories for select using (true);
create policy roles_select on roles for select using (true);
create policy roles_admin on roles for update using (is_admin()) with check (is_admin());
create policy pricing_rules_select on pricing_rules for select using (true);
create policy pricing_rules_admin on pricing_rules for update using (is_admin()) with check (is_admin());
create policy platform_settings_select on platform_settings for select
  using (is_public or is_admin());
create policy platform_settings_admin on platform_settings for all
  using (is_admin()) with check (is_admin());

-- Jobs: an approved employer manages their own.
create policy jobs_select on jobs for select
  using (employer_id = auth.uid() or is_admin());
create policy jobs_insert on jobs for insert
  with check (employer_id = auth.uid() and employer_is_approved(auth.uid()));
create policy jobs_update on jobs for update
  using (employer_id = auth.uid() or is_admin())
  with check (employer_id = auth.uid() or is_admin());

-- Applications: an approved worker applies to an open job and may withdraw;
-- the employer may reject. Hiring goes through functions.
create policy applications_select on applications for select
  using (worker_id = auth.uid() or owns_job(job_id) or is_admin());
create policy applications_insert on applications for insert
  with check (
    worker_id = auth.uid() and status = 'applied'
    and worker_is_approved(auth.uid()) and job_is_open(job_id)
  );
create policy applications_withdraw on applications for update
  using (worker_id = auth.uid() and status = 'applied')
  with check (worker_id = auth.uid() and status = 'withdrawn');
create policy applications_reject on applications for update
  using (owns_job(job_id) and status = 'applied')
  with check (owns_job(job_id) and status = 'rejected');

-- Wallet: read-only for the employer. Credits come from admin approval.
create policy wallet_ledger_select on wallet_ledger for select
  using (employer_id = auth.uid() or is_admin());

create policy payment_claims_select on payment_claims for select
  using (employer_id = auth.uid() or is_admin());
create policy payment_claims_insert on payment_claims for insert
  with check (
    employer_id = auth.uid() and submitted_by = auth.uid() and status = 'pending'
    and reviewed_by is null and reviewed_at is null and ledger_id is null
  );

create policy unlocks_select on unlocks for select
  using (employer_id = auth.uid() or is_admin());
create policy hires_select on hires for select
  using (auth.uid() in (employer_id, worker_id) or is_admin());
create policy deployments_select on deployments for select
  using (auth.uid() in (employer_id, worker_id) or is_admin());
create policy deployment_charges_select on deployment_charges for select
  using (in_deployment(deployment_id) or is_admin());
create policy invoices_select on invoices for select
  using (employer_id = auth.uid() or is_admin());
create policy attendance_select on attendance for select
  using (in_deployment(deployment_id) or is_admin());
create policy replacement_requests_select on replacement_requests for select
  using (in_deployment(deployment_id) or is_admin());
create policy ratings_select on ratings for select
  using (in_deployment(deployment_id) or is_admin());

-- Disputes: the person who raised it, and admins.
create policy disputes_select on disputes for select
  using (raised_by = auth.uid() or is_admin());
create policy disputes_insert on disputes for insert
  with check (raised_by = auth.uid() and status = 'open' and resolution is null);
create policy disputes_admin on disputes for update
  using (is_admin()) with check (is_admin());
create policy dispute_messages_select on dispute_messages for select
  using (in_dispute(dispute_id) or is_admin());
create policy dispute_messages_insert on dispute_messages for insert
  with check (author_id = auth.uid() and (in_dispute(dispute_id) or is_admin()));

-- Contact form: anyone can send, only admins read.
create policy contact_messages_insert on contact_messages for insert with check (true);
create policy contact_messages_select on contact_messages for select using (is_admin());

create policy consents_select on consents for select
  using (user_id = auth.uid() or is_admin());
create policy consents_insert on consents for insert
  with check (user_id = auth.uid());

create policy audit_log_select on audit_log for select using (is_admin());

-- ───────────── Masked views ─────────────
-- These run with the owner's rights on purpose: they are the only window
-- one side of the marketplace has onto the other, and they choose which
-- columns cross over.

-- What a worker sees: open jobs, with nothing that identifies the employer.
create view job_feed as
select
  j.id,
  j.role_id,
  r.name as role_name,
  j.quantity,
  j.duration_months,
  j.urgency,
  j.city,
  j.wage_min,
  j.wage_max,
  j.description,
  j.created_at,
  e.company_type,
  e.rating_avg as employer_rating,
  e.rating_count as employer_rating_count
from jobs j
join employers e on e.id = j.employer_id
join roles r on r.id = j.role_id
where j.status = 'open' and e.status = 'approved';

-- What an employer sees of the people who applied to their jobs. Name,
-- phone and photo are null until the employer has unlocked that worker.
create view candidate_cards as
select
  a.id as application_id,
  a.job_id,
  a.status as application_status,
  a.created_at as applied_at,
  w.id as worker_id,
  w.city,
  w.experience,
  w.id_check,
  w.skill_check,
  w.reference_check,
  w.rating_avg,
  w.rating_count,
  (u.id is not null) as unlocked,
  case when u.id is not null then w.full_name end as full_name,
  case when u.id is not null then p.phone end as phone,
  case when u.id is not null then w.photo_path end as photo_path
from applications a
join jobs j on j.id = a.job_id and j.employer_id = auth.uid()
join workers w on w.id = a.worker_id and w.status = 'approved'
join profiles p on p.id = w.id
left join unlocks u on u.employer_id = j.employer_id and u.worker_id = w.id;

revoke all on job_feed, candidate_cards from anon;
revoke insert, update, delete on job_feed, candidate_cards from authenticated;

-- Internal helpers are not callable through the API.
revoke execute on function public.forbid_change() from public, anon, authenticated;
