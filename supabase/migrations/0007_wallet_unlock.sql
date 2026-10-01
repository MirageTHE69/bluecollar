-- Wallet top-ups (approved by an admin against a UPI / bank payment) and the
-- contact unlock that spends from the wallet. Every function here runs as
-- the database owner and checks the caller itself; end users have no write
-- access to the tables involved.

-- ───────────── Helpers ─────────────
create function public.setting(p_key text) returns jsonb
language sql stable security definer set search_path = public as $$
  select value from platform_settings where key = p_key
$$;

create function public.gst_rate() returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce((public.setting('gst_rate') #>> '{}')::numeric, 0)
$$;

-- Admins, plus trusted callers (service-role key, direct connections).
create function public.require_admin() returns void
language plpgsql stable as $$
begin
  if public.is_end_user() and not public.is_admin() then
    raise exception 'NOT_ADMIN';
  end if;
end;
$$;

-- One wallet operation at a time per employer, so two requests can never
-- both spend the same balance.
create function public.lock_wallet(p_employer uuid) returns void
language sql as $$
  select pg_advisory_xact_lock(hashtextextended(p_employer::text, 42))
$$;

create function public.wallet_balance(p_employer uuid default auth.uid()) returns bigint
language plpgsql stable security definer set search_path = public as $$
begin
  if public.is_end_user() and p_employer is distinct from auth.uid() and not public.is_admin() then
    raise exception 'NOT_ALLOWED';
  end if;
  return coalesce((select sum(amount_paise) from wallet_ledger where employer_id = p_employer), 0);
end;
$$;

create function public.next_invoice_number() returns text
language sql as $$
  select 'BC-' || to_char(now(), 'YYMM') || '-' || lpad(nextval('invoice_number_seq')::text, 5, '0')
$$;

revoke execute on function public.setting(text), public.lock_wallet(uuid), public.next_invoice_number()
  from public, anon, authenticated;

-- ───────────── Top-ups ─────────────
-- Admin confirms the money arrived. Credits the wallet once; a claim that
-- has already been reviewed cannot be approved again. If the amount matches
-- a credit pack, the pack's extra credit is added as a separate bonus entry.
create function public.approve_payment_claim(p_claim uuid) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_claim payment_claims;
  v_ledger bigint;
  v_pack jsonb;
  v_bonus bigint := 0;
begin
  perform public.require_admin();

  select * into v_claim from payment_claims where id = p_claim for update;
  if not found then
    raise exception 'CLAIM_NOT_FOUND';
  end if;
  if v_claim.status <> 'pending' then
    raise exception 'ALREADY_REVIEWED';
  end if;

  perform public.lock_wallet(v_claim.employer_id);

  insert into wallet_ledger (employer_id, amount_paise, kind, note, ref_type, ref_id, created_by)
  values (v_claim.employer_id, v_claim.amount_paise, 'topup',
          v_claim.method || ' · ' || v_claim.utr, 'payment_claim', v_claim.id::text, auth.uid())
  returning id into v_ledger;

  select p into v_pack
  from jsonb_array_elements(coalesce(public.setting('credit_packs'), '[]')) p
  where (p ->> 'pay_paise')::bigint = v_claim.amount_paise
  limit 1;
  if v_pack is not null then
    v_bonus := (v_pack ->> 'credit_paise')::bigint - v_claim.amount_paise;
    if v_bonus > 0 then
      insert into wallet_ledger (employer_id, amount_paise, kind, note, ref_type, ref_id, created_by)
      values (v_claim.employer_id, v_bonus, 'bonus', 'Credit pack bonus', 'payment_claim', v_claim.id::text, auth.uid());
    end if;
  end if;

  update payment_claims
  set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now(), ledger_id = v_ledger
  where id = p_claim;

  insert into audit_log (actor, action, entity, entity_id, detail)
  values (auth.uid(), 'approve', 'payment_claims', p_claim::text,
          jsonb_build_object('amount_paise', v_claim.amount_paise, 'bonus_paise', greatest(v_bonus, 0), 'utr', v_claim.utr));
  return v_ledger;
end;
$$;

create function public.reject_payment_claim(p_claim uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_claim payment_claims;
begin
  perform public.require_admin();
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'REASON_REQUIRED';
  end if;

  select * into v_claim from payment_claims where id = p_claim for update;
  if not found then
    raise exception 'CLAIM_NOT_FOUND';
  end if;
  if v_claim.status <> 'pending' then
    raise exception 'ALREADY_REVIEWED';
  end if;

  update payment_claims
  set status = 'rejected', reviewed_by = auth.uid(), reviewed_at = now(), reject_reason = trim(p_reason)
  where id = p_claim;

  insert into audit_log (actor, action, entity, entity_id, detail)
  values (auth.uid(), 'reject', 'payment_claims', p_claim::text,
          jsonb_build_object('amount_paise', v_claim.amount_paise, 'utr', v_claim.utr, 'reason', trim(p_reason)));
end;
$$;

-- For a payment the admin sees in the bank statement that the employer never
-- submitted a claim for: records and approves it in one step.
create function public.record_payment(
  p_employer uuid, p_amount_paise bigint, p_method payment_method, p_utr text, p_paid_on date
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_claim uuid;
begin
  perform public.require_admin();
  if coalesce(trim(p_utr), '') = '' then
    raise exception 'UTR_REQUIRED';
  end if;

  begin
    insert into payment_claims (employer_id, amount_paise, method, utr, paid_on, submitted_by)
    values (p_employer, p_amount_paise, p_method, trim(p_utr), p_paid_on, auth.uid())
    returning id into v_claim;
  exception when unique_violation then
    raise exception 'UTR_IN_USE';
  end;
  return public.approve_payment_claim(v_claim);
end;
$$;

-- ───────────── Contact unlock ─────────────
-- Price of unlocking one candidate for a job with this role: the unlock fee
-- for the role's skill level, plus GST. The single source for what the
-- screen shows and what the wallet is charged.
create function public.unlock_price(p_role_id integer)
returns table (fee_paise bigint, gst_paise bigint, total_paise bigint)
language sql stable security definer set search_path = public as $$
  select pr.unlock_paise,
         round(pr.unlock_paise * public.gst_rate())::bigint,
         pr.unlock_paise + round(pr.unlock_paise * public.gst_rate())::bigint
  from roles r
  join pricing_rules pr on pr.skill_level = r.skill_level
  where r.id = p_role_id
$$;

-- The employer pays once per worker; unlocking the same worker again (for
-- this or another job) is free and returns the existing unlock. Either the
-- wallet is debited and the unlock and invoice are created, or nothing is.
create function public.unlock_candidate(p_application uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_employer uuid := auth.uid();
  v_worker uuid;
  v_job uuid;
  v_role integer;
  v_status application_status;
  v_unlock uuid;
  v_price record;
  v_ledger bigint;
begin
  select a.worker_id, a.status, j.id, j.role_id
  into v_worker, v_status, v_job, v_role
  from applications a
  join jobs j on j.id = a.job_id
  where a.id = p_application and j.employer_id = v_employer;
  if not found then
    raise exception 'NOT_YOUR_APPLICATION';
  end if;
  if not public.employer_is_approved(v_employer) then
    raise exception 'EMPLOYER_NOT_APPROVED';
  end if;

  perform public.lock_wallet(v_employer);

  select id into v_unlock from unlocks where employer_id = v_employer and worker_id = v_worker;
  if found then
    return v_unlock;
  end if;

  if v_status in ('withdrawn', 'rejected') or not public.worker_is_approved(v_worker) then
    raise exception 'CANDIDATE_NOT_AVAILABLE';
  end if;

  select * into v_price from public.unlock_price(v_role);
  if public.wallet_balance(v_employer) < v_price.total_paise then
    raise exception 'INSUFFICIENT_BALANCE';
  end if;

  insert into wallet_ledger (employer_id, amount_paise, kind, note, ref_type, ref_id, created_by)
  values (v_employer, -v_price.total_paise, 'unlock', 'Contact unlock', 'application', p_application::text, v_employer)
  returning id into v_ledger;

  insert into unlocks (employer_id, worker_id, job_id, price_paise, ledger_id)
  values (v_employer, v_worker, v_job, v_price.total_paise, v_ledger)
  returning id into v_unlock;

  insert into invoices (number, employer_id, ledger_id, description, fee_paise, gst_paise)
  values (public.next_invoice_number(), v_employer, v_ledger,
          'Contact unlock: facilitation and technology service fee', v_price.fee_paise, v_price.gst_paise);

  return v_unlock;
end;
$$;

-- ───────────── Views ─────────────
-- The employer's shortlist card also lists the candidate's skills.
create or replace view candidate_cards as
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
  case when u.id is not null then w.photo_path end as photo_path,
  (select array_agg(r.name order by r.name)
   from worker_roles wr join roles r on r.id = wr.role_id
   where wr.worker_id = w.id) as skills
from applications a
join jobs j on j.id = a.job_id and j.employer_id = auth.uid()
join workers w on w.id = a.worker_id and w.status = 'approved'
join profiles p on p.id = w.id
left join unlocks u on u.employer_id = j.employer_id and u.worker_id = w.id;

-- A worker's own applications. The employer stays anonymous until they have
-- unlocked this worker's contact; then the worker sees who will be calling.
create view my_applications as
select
  a.id as application_id,
  a.status,
  a.created_at as applied_at,
  j.id as job_id,
  j.status as job_status,
  r.name as role_name,
  j.city,
  j.quantity,
  j.wage_min,
  j.wage_max,
  j.urgency,
  (u.id is not null) as contacted,
  case when u.id is not null then e.company_name end as company_name,
  case when u.id is not null then e.contact_person end as contact_person
from applications a
join jobs j on j.id = a.job_id
join roles r on r.id = j.role_id
join employers e on e.id = j.employer_id
left join unlocks u on u.employer_id = j.employer_id and u.worker_id = a.worker_id
where a.worker_id = auth.uid();

revoke all on my_applications from anon;
revoke insert, update, delete on my_applications from authenticated;

-- ───────────── Storage: payment screenshots ─────────────
-- Files live at <employer id>/<file name>; only that employer and admins read them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

create policy payment_proofs_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy payment_proofs_read on storage.objects for select to authenticated
  using (
    bucket_id = 'payment-proofs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

-- A claim's screenshot must be in the employer's own folder.
drop policy payment_claims_insert on payment_claims;
create policy payment_claims_insert on payment_claims for insert
  with check (
    employer_id = auth.uid() and submitted_by = auth.uid() and status = 'pending'
    and reviewed_by is null and reviewed_at is null and ledger_id is null and reject_reason is null
    and (screenshot_path is null or screenshot_path like auth.uid()::text || '/%')
  );

-- ───────────── Audit trail for configuration ─────────────
-- Payment details decide where employers send money, and prices decide what
-- they are charged, so every change records who made it and the old and new
-- values. The trigger argument is the name of the row's key column.
create function public.audit_config() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if to_jsonb(old) is distinct from to_jsonb(new) then
    insert into audit_log (actor, action, entity, entity_id, detail)
    values (auth.uid(), 'change', tg_table_name, to_jsonb(new) ->> tg_argv[0],
            jsonb_build_object('before', to_jsonb(old), 'after', to_jsonb(new)));
  end if;
  return new;
end;
$$;
revoke execute on function public.audit_config() from public, anon, authenticated;

create trigger audit_platform_settings after update on platform_settings
  for each row execute function public.audit_config('key');
create trigger audit_pricing_rules after update on pricing_rules
  for each row execute function public.audit_config('skill_level');
