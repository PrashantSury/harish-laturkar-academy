begin;

create table public.pyq_papers (
  id uuid primary key default gen_random_uuid(),
  exam_class text not null check (exam_class in ('4th-5th', '7th', '8th-scholarship', 'nmms')),
  exam_year integer not null check (exam_year in (2024, 2025)),
  paper_number text not null check (paper_number in ('Paper 1 (MAT / Marathi-Math)', 'Paper 2 (SAT / English-MAT)')),
  title_mr text not null,
  title_en text not null,
  duration_minutes integer not null check (duration_minutes between 1 and 120),
  total_marks integer not null check (total_marks > 0),
  question_pdf_url text check (question_pdf_url ~ '^https?://'),
  answer_key_pdf_url text check (answer_key_pdf_url ~ '^https?://'),
  questions_json jsonb not null check (
    jsonb_typeof(questions_json) = 'array' and jsonb_array_length(questions_json) > 0
  ),
  created_at timestamptz not null default now(),
  unique (exam_class, exam_year, paper_number)
);

alter table public.pyq_papers enable row level security;
revoke all on public.pyq_papers from public, anon, authenticated;
grant select on public.pyq_papers to anon, authenticated;
grant insert, update, delete on public.pyq_papers to authenticated;

create policy "Public can read paper catalog" on public.pyq_papers
  for select to anon, authenticated using (true);
create policy "Teachers can insert papers" on public.pyq_papers
  for insert to authenticated with check ((select auth.jwt()->'app_metadata'->>'role') = 'teacher');
create policy "Teachers can update papers" on public.pyq_papers
  for update to authenticated using ((select auth.jwt()->'app_metadata'->>'role') = 'teacher')
  with check ((select auth.jwt()->'app_metadata'->>'role') = 'teacher');
create policy "Teachers can delete papers" on public.pyq_papers
  for delete to authenticated using ((select auth.jwt()->'app_metadata'->>'role') = 'teacher');

-- These are original academy practice questions, grouped by reference year and
-- paper pattern. They are not transcriptions of official 2024/2025 question papers.
with classes(exam_class, label_en, label_mr, difficulty) as (
  values ('4th-5th', 'Class 4 & 5 Scholarship', '४ थी / ५ वी शिष्यवृत्ती', 1),
         ('7th', 'Class 7 Scholarship', '७ वी शिष्यवृत्ती', 2),
         ('8th-scholarship', 'Class 8 Scholarship', '८ वी शिष्यवृत्ती', 3),
         ('nmms', 'NMMS Class 8', 'NMMS इयत्ता ८ वी', 4)
), variants as (
  select *, difficulty * 4 + (exam_year - 2024) as n
  from classes cross join (values (2024), (2025)) years(exam_year)
  cross join (values (1), (2)) papers(paper)
), questions as (
  select v.*, q.*
  from variants v
  cross join lateral (
    select 1 as position,
      case when paper = 2 and exam_class = 'nmms' then 'Which organ pumps blood through the body?' when paper = 2 then 'Which word is the opposite of “early”?' when exam_class = 'nmms' then 'Which number comes next: 4, 8, 16, 32?' else 'What is the plural of the Marathi word “पुस्तक”?' end as en,
      case when paper = 2 and exam_class = 'nmms' then 'शरीरात रक्त पंप करणारा अवयव कोणता?' when paper = 2 then '“early” या शब्दाचा विरुद्धार्थी शब्द कोणता?' when exam_class = 'nmms' then '४, ८, १६, ३२ या मालिकेतील पुढील संख्या कोणती?' else '“पुस्तक” या शब्दाचे अनेकवचन कोणते?' end as mr,
      case when paper = 2 and exam_class = 'nmms' then array['Lungs','Heart','Stomach','Brain'] when paper = 2 then array['soon','late','quick','first'] when exam_class = 'nmms' then array['48','64','36','40'] else array['पुस्तकाचा','पुस्तके','पुस्तकात','पुस्तकास'] end as options_en,
      case when paper = 2 and exam_class = 'nmms' then array['फुफ्फुसे','हृदय','पोट','मेंदू'] when paper = 2 then array['soon','late','quick','first'] when exam_class = 'nmms' then array['४८','६४','३६','४०'] else array['पुस्तकाचा','पुस्तके','पुस्तकात','पुस्तकास'] end as options_mr,
      1 as correct_index,
      case when paper = 2 and exam_class = 'nmms' then 'The heart circulates blood through the body.' when paper = 2 then 'Late means after the expected time.' when exam_class = 'nmms' then 'Each term doubles the preceding term.' else 'पुस्तके refers to more than one book.' end as explanation_en,
      case when paper = 2 and exam_class = 'nmms' then 'हृदय शरीरामध्ये रक्ताभिसरण घडवते.' when paper = 2 then 'Late म्हणजे अपेक्षित वेळेनंतर.' when exam_class = 'nmms' then 'प्रत्येक पद आधीच्या पदाच्या दुप्पट आहे.' else 'एकापेक्षा अधिक पुस्तकांसाठी “पुस्तके” हा शब्द वापरतात.' end as explanation_mr
    union all
    select 2,
      case when paper = 1 and exam_class <> 'nmms' then format('What is %s × 4?', n) else format('What is the next term: %s, %s, %s?', n, n + 3, n + 6) end,
      case when paper = 1 and exam_class <> 'nmms' then format('%s × ४ किती?', n) else format('%s, %s, %s यानंतर कोणते पद येईल?', n, n + 3, n + 6) end,
      case when paper = 1 and exam_class <> 'nmms' then array[(n*4)::text,(n*3)::text,(n+4)::text,(n*4+4)::text] else array[(n+9)::text,(n+8)::text,(n+10)::text,(n+12)::text] end,
      case when paper = 1 and exam_class <> 'nmms' then array[(n*4)::text,(n*3)::text,(n+4)::text,(n*4+4)::text] else array[(n+9)::text,(n+8)::text,(n+10)::text,(n+12)::text] end,
      0,
      case when paper = 1 and exam_class <> 'nmms' then format('Add %s four times.', n) else 'Add 3 to each term.' end,
      case when paper = 1 and exam_class <> 'nmms' then format('%s ची चार वेळा बेरीज करा.', n) else 'प्रत्येक पदात ३ मिळवा.' end
    union all
    select 3,
      case when exam_class = 'nmms' and paper = 2 then 'Which direction is opposite to east?' when paper = 1 and exam_class <> 'nmms' then 'How many minutes are in two hours?' else 'Which does not belong: circle, square, triangle, mango?' end,
      case when exam_class = 'nmms' and paper = 2 then 'पूर्वेच्या विरुद्ध दिशा कोणती?' when paper = 1 and exam_class <> 'nmms' then 'दोन तासांत किती मिनिटे असतात?' else 'गटात न बसणारा शब्द कोणता: वर्तुळ, चौरस, त्रिकोण, आंबा?' end,
      case when exam_class = 'nmms' and paper = 2 then array['East','North','South','West'] when paper = 1 and exam_class <> 'nmms' then array['30','60','90','120'] else array['Circle','Square','Triangle','Mango'] end,
      case when exam_class = 'nmms' and paper = 2 then array['पूर्व','उत्तर','दक्षिण','पश्चिम'] when paper = 1 and exam_class <> 'nmms' then array['३०','६०','९०','१२०'] else array['वर्तुळ','चौरस','त्रिकोण','आंबा'] end,
      3,
      case when exam_class = 'nmms' and paper = 2 then 'West lies opposite east.' when paper = 1 and exam_class <> 'nmms' then 'Each hour contains 60 minutes.' else 'Mango is a fruit. The other choices are shapes.' end,
      case when exam_class = 'nmms' and paper = 2 then 'पश्चिम ही पूर्वेच्या विरुद्ध दिशा आहे.' when paper = 1 and exam_class <> 'nmms' then 'एका तासात ६० मिनिटे असतात.' else 'आंबा हे फळ आहे. इतर पर्याय आकृत्या आहेत.' end
  ) q
)
insert into public.pyq_papers (exam_class, exam_year, paper_number, title_mr, title_en, duration_minutes, total_marks, questions_json)
select exam_class, exam_year,
  case paper when 1 then 'Paper 1 (MAT / Marathi-Math)' else 'Paper 2 (SAT / English-MAT)' end,
  format('%s · %s · पेपर %s', label_mr, exam_year, paper),
  format('%s · %s · Paper %s', label_en, exam_year, paper),
  90, case exam_class when 'nmms' then 90 else 150 end,
  jsonb_agg(jsonb_build_object(
    'prompt', jsonb_build_object('mr', mr, 'en', en),
    'options', (select jsonb_agg(jsonb_build_object('mr', options_mr[i], 'en', options_en[i]) order by i) from generate_subscripts(options_en, 1) i),
    'correct_index', correct_index,
    'explanation', jsonb_build_object('mr', explanation_mr, 'en', explanation_en)
  ) order by position)
from questions
group by exam_class, exam_year, paper, label_mr, label_en;

commit;
