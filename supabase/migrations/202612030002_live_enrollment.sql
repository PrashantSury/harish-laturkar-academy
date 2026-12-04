begin;

alter table public.live_batches
  add column syllabus_mr text not null default '' check (char_length(syllabus_mr) <= 2000),
  add column syllabus_en text not null default '' check (char_length(syllabus_en) <= 2000);

create table public.student_leads (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.live_batches(id),
  student_name text not null check (char_length(btrim(student_name)) between 2 and 100),
  student_standard smallint not null check (student_standard in (4, 5, 7, 8)),
  district text not null check (char_length(btrim(district)) between 2 and 80),
  parent_whatsapp text not null check (parent_whatsapp ~ '^[+]91[6-9][0-9]{9}$'),
  created_at timestamptz not null default now()
);
create unique index student_leads_enrollment_idx
  on public.student_leads (batch_id, parent_whatsapp, student_standard, lower(student_name));
create index student_leads_recent_idx on public.student_leads (created_at desc);

alter table public.student_leads enable row level security;
revoke all on public.student_leads from public, anon, authenticated;
grant select on public.student_leads to authenticated;
create policy "Teachers can read enrollment leads" on public.student_leads
  for select to authenticated using ((select auth.jwt()->'app_metadata'->>'role') = 'teacher');

-- Expose only information that belongs on the public timetable.
create function public.list_active_live_batches()
returns table (id uuid, batch_name text, target_exam text, timing text, fee numeric, syllabus_mr text, syllabus_en text)
language sql stable security definer set search_path = ''
as $$
  select b.id, b.batch_name, b.target_exam, b.timing, b.fee, b.syllabus_mr, b.syllabus_en
  from public.live_batches as b
  where b.is_active
  order by b.batch_name, b.id;
$$;

create function public.register_live_batch_lead(
  p_batch_id uuid, p_student_name text, p_student_standard smallint, p_district text, p_parent_whatsapp text
)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_batch_name text;
begin
  select b.batch_name into v_batch_name
  from public.live_batches as b
  where b.id = p_batch_id and b.is_active
  for share;

  if not found then return null; end if;

  insert into public.student_leads (batch_id, student_name, student_standard, district, parent_whatsapp)
  values (p_batch_id, btrim(p_student_name), p_student_standard, btrim(p_district), p_parent_whatsapp)
  on conflict (batch_id, parent_whatsapp, student_standard, lower(student_name)) do nothing;

  -- The same response is returned for a retry, without exposing existing lead data.
  return v_batch_name;
end;
$$;

revoke execute on function public.list_active_live_batches() from public, anon, authenticated;
revoke execute on function public.register_live_batch_lead(uuid, text, smallint, text, text) from public, anon, authenticated;
grant execute on function public.list_active_live_batches() to anon, authenticated;
grant execute on function public.register_live_batch_lead(uuid, text, smallint, text, text) to anon, authenticated;

commit;