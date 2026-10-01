-- Removes every test and demo account (emails like e2e-...@example.com and
-- demo-...@example.com) together with their jobs, payments, wallet entries,
-- invoices and audit entries. Run in Supabase → SQL Editor before launch.
--
-- The wallet ledger and audit log are append-only, so this briefly switches
-- those guards off inside one transaction. Never adapt this for real accounts.
begin;

create temp table _test_users on commit drop as
  select id from auth.users
  where email like 'e2e-%@example.com'    -- accounts made by the browser tests
     or email like 'demo-%@example.com';  -- demo accounts; delete this line to keep them

alter table wallet_ledger disable trigger wallet_ledger_append_only;
alter table audit_log disable trigger audit_log_append_only;

delete from invoices where employer_id in (select id from _test_users);
delete from unlocks
  where employer_id in (select id from _test_users) or worker_id in (select id from _test_users);
delete from audit_log
  where actor in (select id from _test_users)
     or entity_id in (select id::text from _test_users)
     or entity_id in (select id::text from payment_claims where employer_id in (select id from _test_users));
update payment_claims set ledger_id = null where employer_id in (select id from _test_users);
delete from wallet_ledger where employer_id in (select id from _test_users);
delete from payment_claims where employer_id in (select id from _test_users);

-- Profiles, workers, employers, jobs and applications go with the login.
delete from auth.users where id in (select id from _test_users);

alter table wallet_ledger enable trigger wallet_ledger_append_only;
alter table audit_log enable trigger audit_log_append_only;

commit;
