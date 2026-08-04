-- ============================================================================
-- Storage buckets + policies
-- Run this in the Supabase SQL editor (storage schema is managed by Supabase).
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/png','image/jpeg','image/webp']),
  ('resumes', 'resumes', false, 10485760, array['application/pdf']),
  ('reports', 'reports', false, 10485760, array['application/pdf']),
  ('recordings', 'recordings', false, 104857600, array['audio/webm','audio/mpeg','video/webm','video/mp4'])
on conflict (id) do nothing;

-- Avatars: public read, owner write
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');
create policy "avatars_owner_write" on storage.objects
  for insert with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "avatars_owner_update" on storage.objects
  for update using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- Resumes: private, owner only
create policy "resumes_owner_rw" on storage.objects
  for all using (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

-- Reports: private, owner only
create policy "reports_owner_rw" on storage.objects
  for all using (bucket_id = 'reports' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'reports' and auth.uid()::text = (storage.foldername(name))[1]);

-- Recordings: private, owner only
create policy "recordings_owner_rw" on storage.objects
  for all using (bucket_id = 'recordings' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'recordings' and auth.uid()::text = (storage.foldername(name))[1]);

-- Convention: files are stored at "{bucket}/{user_id}/{filename}" so the
-- (storage.foldername(name))[1] check above enforces per-user ownership.
