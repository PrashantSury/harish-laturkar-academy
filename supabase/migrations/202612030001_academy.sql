begin;

create table public.study_materials (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  exam_category text not null check (exam_category in ('class-4', 'class-5', 'class-7', 'class-8', 'nmms')),
  subject text not null check (char_length(btrim(subject)) between 1 and 80),
  file_url text not null check (file_url ~ '^https?://'),
  created_at timestamptz not null default now()
);
create index study_materials_recent_idx on public.study_materials (created_at desc, id);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 160),
  exam_category text not null check (exam_category in ('class-4', 'class-5', 'class-7', 'class-8', 'nmms')),
  questions_json jsonb not null check (
    jsonb_typeof(questions_json) = 'object'
    and questions_json ? 'duration_minutes'
    and questions_json ? 'questions'
    and jsonb_typeof(questions_json->'duration_minutes') = 'number'
    and case when jsonb_typeof(questions_json->'questions') = 'array'
      then jsonb_array_length(questions_json->'questions') between 1 and 50 else false end
  )
);

create table public.live_batches (
  id uuid primary key default gen_random_uuid(),
  batch_name text not null check (char_length(btrim(batch_name)) between 1 and 160),
  target_exam text not null check (target_exam in ('class-4', 'class-5', 'class-7', 'class-8', 'nmms')),
  timing text not null check (char_length(btrim(timing)) between 1 and 160),
  zoom_info text not null default '' check (char_length(zoom_info) <= 1000),
  fee numeric(10, 2) not null default 0 check (fee between 0 and 99999999.99),
  is_active boolean not null default true
);

alter table public.study_materials enable row level security;
alter table public.quizzes enable row level security;
alter table public.live_batches enable row level security;

revoke all on public.study_materials, public.quizzes, public.live_batches from anon, authenticated;
grant select on public.study_materials, public.quizzes to anon, authenticated;
grant insert on public.study_materials, public.quizzes to authenticated;
grant select, insert, update on public.live_batches to authenticated;

create policy "Anyone can read study materials" on public.study_materials for select to anon, authenticated using (true);
create policy "Anyone can read practice quizzes" on public.quizzes for select to anon, authenticated using (true);
create policy "Teachers can add study materials" on public.study_materials for insert to authenticated
  with check ((select auth.jwt()->'app_metadata'->>'role') = 'teacher');
create policy "Teachers can add quizzes" on public.quizzes for insert to authenticated
  with check ((select auth.jwt()->'app_metadata'->>'role') = 'teacher');
create policy "Teachers can read live batches" on public.live_batches for select to authenticated
  using ((select auth.jwt()->'app_metadata'->>'role') = 'teacher');
create policy "Teachers can add live batches" on public.live_batches for insert to authenticated
  with check ((select auth.jwt()->'app_metadata'->>'role') = 'teacher');
create policy "Teachers can update live batches" on public.live_batches for update to authenticated
  using ((select auth.jwt()->'app_metadata'->>'role') = 'teacher')
  with check ((select auth.jwt()->'app_metadata'->>'role') = 'teacher');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('study-materials', 'study-materials', true, 4194304, array['application/pdf']);

create policy "Teachers can list PDF objects" on storage.objects for select to authenticated
  using (bucket_id = 'study-materials' and (select auth.jwt()->'app_metadata'->>'role') = 'teacher');
create policy "Teachers can upload PDF objects" on storage.objects for insert to authenticated
  with check (bucket_id = 'study-materials' and (select auth.jwt()->'app_metadata'->>'role') = 'teacher');
create policy "Teachers can remove PDF objects" on storage.objects for delete to authenticated
  using (bucket_id = 'study-materials' and (select auth.jwt()->'app_metadata'->>'role') = 'teacher');

commit;