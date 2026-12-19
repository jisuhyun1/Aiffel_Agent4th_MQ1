-- 003_storage.sql
-- 사진 저장소: 비공개 버킷 outfit-images (파일당 5MB, jpeg/png/webp만)
-- 경로 규칙: {user_id}/saved/{saved_id}/{파일}, {user_id}/closet/{item_id}.jpg
-- 정책: 첫 번째 폴더명이 본인 auth.uid() 일 때만 읽기 · 올리기 · 삭제. 기술명세서 6.3 참고.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'outfit-images',
  'outfit-images',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "outfit_images_select_own" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'outfit-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "outfit_images_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'outfit-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "outfit_images_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'outfit-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
