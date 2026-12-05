begin;

alter table public.pyq_papers
  drop constraint pyq_papers_exam_year_check,
  drop constraint pyq_papers_questions_json_check,
  alter column questions_json drop not null,
  add constraint pyq_papers_exam_year_check check (exam_year between 2000 and 9999),
  add constraint pyq_papers_questions_json_check check (
    case
      when questions_json is null then question_pdf_url is not null
      when jsonb_typeof(questions_json) = 'array' then jsonb_array_length(questions_json) > 0
      else false
    end
  ),
  add column has_questions boolean generated always as (questions_json is not null) stored;

commit;
