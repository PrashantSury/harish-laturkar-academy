"use client";

import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { ACADEMY_WHATSAPP_NUMBER, getWhatsAppUrl } from "@/data/content";
import { syllabus, syllabusIds, type SyllabusId, type SyllabusSubject } from "@/data/syllabus";

const labels = {
  mr: {
    heading: "अभ्यासक्रम व परीक्षा पद्धती २०२६–२७", selector: "परीक्षा निवडा", pattern: "परीक्षेचे स्वरूप",
    papers: "एकूण पेपर", questions: "बहुपर्यायी प्रश्न", marks: "गुण", duration: "प्रति पेपर वेळ",
    minutes: "मिनिटे", accessibility: "पात्र दिव्यांग विद्यार्थ्यांसाठी प्रति पेपर", negative: "नकारात्मक गुणांकन",
    none: "नाही", modules: "सराव घटक", official: "MSCE परीक्षा संकेतस्थळ",
    watch: "विषयाची व्याख्याने पाहा", pdf: "अधिकृत अभ्यासक्रम PDF", print: "अभ्यासक्रम छापा / PDF जतन करा",
    enquire: "बॅचची चौकशी करा",
    message: (exam: string) => `नमस्कार, मला “${exam}” या परीक्षेच्या तयारीसाठी बॅचची माहिती हवी आहे.`,
  },
  en: {
    heading: "2026–27 Syllabus & Exam Pattern", selector: "Choose an exam", pattern: "Exam pattern",
    papers: "Total papers", questions: "MCQs", marks: "Marks", duration: "Duration per paper",
    minutes: "minutes", accessibility: "Per paper for eligible candidates with disabilities", negative: "Negative marking",
    none: "None", modules: "Foundation modules", official: "MSCE exam portal",
    watch: "Watch Topic Lectures", pdf: "Download Official Syllabus PDF", print: "Print / Save syllabus as PDF",
    enquire: "Enquire for Batch",
    message: (exam: string) => `Hello, I’d like to know about preparation batches for “${exam}”.`,
  },
};

function printSyllabus() {
  const collapsed = Array.from(document.querySelectorAll<HTMLDetailsElement>(".syllabus-hub details:not([open])"));
  window.addEventListener("afterprint", () => {
    collapsed.forEach((section) => { section.open = false; });
  }, { once: true });
  collapsed.forEach((section) => { section.open = true; });
  window.print();
}

function total(subjects: readonly SyllabusSubject[], field: "marks" | "questions") {
  return subjects.reduce((count, item) => count + (item[field] ?? 0), 0);
}

export default function SyllabusHub({ selected }: { selected: SyllabusId }) {
  const { lang } = useLanguage();
  const copy = labels[lang];
  const program = syllabus[selected];
  const subjects = program.papers.flatMap((paper) => paper.subjects);
  const number = new Intl.NumberFormat(lang === "mr" ? "mr-IN-u-nu-deva" : "en-IN");
  const weight = (questions: number, marks: number) => `${number.format(questions)} ${copy.questions} · ${number.format(marks)} ${copy.marks}`;
  const enquiry = getWhatsAppUrl(copy.message(program.title[lang]), ACADEMY_WHATSAPP_NUMBER);
  const stats = [
    [copy.papers, number.format(program.papers.length)],
    [copy.questions, number.format(total(subjects, "questions"))],
    [copy.marks, number.format(total(subjects, "marks"))],
    [copy.duration, `${number.format(program.duration ?? 0)} ${copy.minutes}`],
    [copy.negative, copy.none],
  ];

  function renderSubject(item: SyllabusSubject) {
    const filter = new URLSearchParams({ subject: item.filter });
    if (program.lectureExam) filter.set("exam", program.lectureExam);
    return (
      <details key={item.filter} className="group rounded-xl border border-line bg-card">
        <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 rounded-xl px-4 py-3 hover:bg-tint sm:px-5">
          <span className="font-semibold">{item.title[lang]}</span>
          {item.questions !== undefined && item.marks !== undefined && (
            <span className="text-sm text-muted">{weight(item.questions, item.marks)}</span>
          )}
          <ChevronDown size={19} className="ml-auto shrink-0 text-highlight group-open:rotate-180 print:hidden" aria-hidden="true" />
        </summary>
        <div className="border-t border-line p-4 sm:p-5">
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {item.topics.map((topic) => (
              <li key={topic.en} className="flex items-start gap-2 text-sm leading-relaxed sm:text-base">
                <Check size={17} className="mt-1 shrink-0 text-highlight" aria-hidden="true" />{topic[lang]}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2 print:hidden">
            <Link href={`/lectures?${filter}`} className="button button-primary">{copy.watch}</Link>
            {item.officialPdf
              ? <a href={item.officialPdf} className="button button-outline">{copy.pdf}</a>
              : <button type="button" onClick={printSyllabus} className="button button-outline">{copy.print}</button>}
            <a href={enquiry} className="button button-outline">{copy.enquire}</a>
          </div>
        </div>
      </details>
    );
  }

  return (
    <div className="syllabus-hub">
      <header className="academy-hero border-b border-line">
        <div className="shell py-10 text-center sm:py-14">
          <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">{copy.heading}</h1>
          <nav aria-label={copy.selector} className="mt-6 flex flex-wrap justify-center gap-2 print:hidden">
            {syllabusIds.map((id) => (
              <Link key={id} href={`/syllabus?exam=${id}`} scroll={false} aria-current={id === selected ? "page" : undefined} className="min-h-11 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold hover:bg-tint-strong aria-[current=page]:border-highlight/50 aria-[current=page]:bg-highlight/10 aria-[current=page]:text-highlight">
                {syllabus[id].tab[lang]}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <article key={selected} className="shell space-y-7 py-8 sm:py-12">
        <header>
          <h2 className="text-2xl font-semibold sm:text-3xl">{program.title[lang]}</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">{program.note[lang]}</p>
          {program.officialSource && <a href={program.officialSource} className="mt-3 inline-block text-sm font-semibold text-highlight underline underline-offset-4 print:hidden">{copy.official}</a>}
        </header>
        {program.duration !== undefined && (
          <section aria-labelledby="syllabus-pattern" className="rounded-xl border border-line bg-card p-4 sm:p-6">
            <h3 id="syllabus-pattern" className="text-xl font-semibold">{copy.pattern}</h3>
            <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
              {stats.map(([label, value]) => (
                <div key={label} className="rounded-lg bg-tint p-3">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="mt-1 text-lg font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            {program.accessibleDuration && <p className="mt-4 text-sm text-muted">{copy.accessibility} · {number.format(program.accessibleDuration)} {copy.minutes}</p>}
            {program.qualifying && <p className="mt-2 text-sm font-medium text-highlight">{program.qualifying[lang]}</p>}
          </section>
        )}
        {program.papers.map((paper) => (
          <section key={paper.title.en} className="space-y-3">
            <h3 className="text-xl font-semibold sm:text-2xl">{paper.title[lang]}</h3>
            <p className="text-sm text-muted">{weight(total(paper.subjects, "questions"), total(paper.subjects, "marks"))}</p>
            {paper.subjects.map(renderSubject)}
          </section>
        ))}
        {program.modules && (
          <section className="space-y-3">
            <h3 className="text-xl font-semibold sm:text-2xl">{copy.modules}</h3>
            {program.modules.map(renderSubject)}
          </section>
        )}
      </article>
    </div>
  );
}
