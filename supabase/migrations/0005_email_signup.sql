-- Sign-up by email and password. The mobile number is collected as a contact
-- field (it is what employers unlock); it is not verified by OTP, so the team
-- confirms it on the verification call.

-- One account per mobile number.
create unique index profiles_phone_idx on profiles (phone) where phone is not null;

-- What the employer said they need when they registered. Context for the
-- admin approving them; real job posts come later.
alter table employers add column initial_need jsonb;

drop function public.register_profile(user_role, text);

-- The only way an end user gets a profile. Role can be worker or employer,
-- never admin. Phone is an Indian mobile number, stored as +91XXXXXXXXXX, and
-- cannot be changed by the user afterwards (see guard_profiles).
create function public.register_profile(p_role user_role, p_phone text, p_locale text default 'en')
returns profiles
language plpgsql security definer set search_path = public as $$
declare
  v_profile profiles;
  v_digits text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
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

  if length(v_digits) = 12 and left(v_digits, 2) = '91' then
    v_digits := substr(v_digits, 3);
  elsif length(v_digits) = 11 and left(v_digits, 1) = '0' then
    v_digits := substr(v_digits, 2);
  end if;
  if v_digits !~ '^[6-9][0-9]{9}$' then
    raise exception 'INVALID_PHONE';
  end if;

  begin
    insert into profiles (id, role, phone, locale)
    values (auth.uid(), p_role, '+91' || v_digits, p_locale)
    returning * into v_profile;
  exception when unique_violation then
    raise exception 'PHONE_IN_USE';
  end;
  return v_profile;
end;
$$;

-- A document row must point into the worker's own storage folder, so nobody
-- can attach someone else's file to their profile.
drop policy worker_documents_insert on worker_documents;
create policy worker_documents_insert on worker_documents for insert
  with check (worker_id = auth.uid() and storage_path like auth.uid()::text || '/%');

-- "Verified" has one meaning: a worker cannot be approved unless the ID and
-- skill checks have passed. The reference check is optional.
alter table workers add constraint workers_approved_needs_checks
  check (status <> 'approved' or (id_check = 'passed' and skill_check = 'passed'));

-- ───────────── Audit trail for reviews ─────────────
-- Records who changed a verification status or check, and from what to what.
-- Trigger arguments are the column names to watch.
create function public.audit_review() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_before jsonb := '{}';
  v_after jsonb := '{}';
  v_col text;
begin
  foreach v_col in array tg_argv loop
    if to_jsonb(old) -> v_col is distinct from to_jsonb(new) -> v_col then
      v_before := v_before || jsonb_build_object(v_col, to_jsonb(old) -> v_col);
      v_after := v_after || jsonb_build_object(v_col, to_jsonb(new) -> v_col);
    end if;
  end loop;

  if v_after <> '{}' then
    insert into audit_log (actor, action, entity, entity_id, detail)
    values (auth.uid(), 'review', tg_table_name, new.id::text, jsonb_build_object('before', v_before, 'after', v_after));
  end if;
  return new;
end;
$$;
revoke execute on function public.audit_review() from public, anon, authenticated;

create trigger audit_workers after update on workers
  for each row execute function public.audit_review('status', 'id_check', 'skill_check', 'reference_check');
create trigger audit_employers after update on employers
  for each row execute function public.audit_review('status');
create trigger audit_worker_documents after update on worker_documents
  for each row execute function public.audit_review('status');
