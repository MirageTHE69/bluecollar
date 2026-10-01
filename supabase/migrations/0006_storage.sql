-- Private storage for worker ID and licence uploads.
-- Files live at <worker id>/<file name>. Only that worker and admins can
-- read them; employers never can.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'worker-documents',
  'worker-documents',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do nothing;

create policy worker_documents_upload on storage.objects for insert to authenticated
  with check (
    bucket_id = 'worker-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy worker_documents_read on storage.objects for select to authenticated
  using (
    bucket_id = 'worker-documents'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );
