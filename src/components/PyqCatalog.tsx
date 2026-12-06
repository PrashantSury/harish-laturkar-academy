"use client";

import Link from "next/link";
import { useState } from "react";
import PaperPdfLink from "./PaperPdfLink";
import { useLanguage } from "@/context/LanguageContext";
import { classLabels, paperClasses } from "@/data/playlist";
import { paperCopy, type PaperSummary } from "@/data/pyq";

export default function PyqCatalog({ papers, initialClass }: { papers: PaperSummary[] | null; initialClass: string }) {
  const { lang } = useLanguage();
  const copy = paperCopy[lang];
  const [exam, setExam] = useState(initialClass);
  const [year, setYear] = useState("");
  const years = [...new Set(papers?.map((paper) => paper.exam_year))].sort((a, b) => b - a);
  const filtered = papers?.filter((paper) => (!exam || paper.exam_class === exam) && (!year || String(paper.exam_year) === year));
  return (
    <section id="previous-year-papers" aria-labelledby="papers-heading" className="scroll-mt-24 border-t border-line">
      <header className="shell pt-8 sm:pt-10">
        <h2 id="papers-heading" className="text-3xl font-semibold tracking-tight">{copy.heading}</h2>
        <p className="mt-3 max-w-2xl text-muted">{copy.sample}</p>
      </header>
      <div className="shell space-y-5 pt-5 pb-8 sm:pb-10">
        <div className="grid gap-3 sm:grid-cols-2">
          <label>{copy.exam}
            <select className="mt-1 block min-h-11 w-full rounded-lg border border-line bg-panel px-3" value={exam} onChange={(event) => setExam(event.target.value)}>
              <option value="">{copy.all}</option>
              {paperClasses.map((key) => <option key={key} value={key}>{classLabels[lang][key]}</option>)}
            </select>
          </label>
          <label>{copy.year}
            <select className="mt-1 block min-h-11 w-full rounded-lg border border-line bg-panel px-3" value={year} onChange={(event) => setYear(event.target.value)}>
              <option value="">{copy.all}</option>
              {years.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
        </div>
        {!filtered?.length && <p role="status">{papers === null ? copy.unavailable : copy.empty}</p>}
        <ul className="grid gap-4 sm:grid-cols-2">
          {filtered?.map((paper) => (
            <li key={paper.id} className="flex flex-col gap-3 rounded-xl border border-line bg-card p-5">
              <span className="w-fit rounded-full border border-line px-2 py-1 text-sm text-highlight">{paper.exam_year}</span>
              <h3 className="text-xl font-semibold">{paper[`title_${lang}`]}</h3>
              <p className="text-sm text-muted">{paper.total_marks} {copy.marks} · {paper.duration_minutes} {copy.duration}</p>
              <div className="mt-auto flex flex-wrap gap-2">
                {paper.has_questions && <Link href={`/pyq/${paper.id}/solve`} className="button button-primary">{copy.solve}</Link>}
                <PaperPdfLink paper={paper} kind="question" />
                <PaperPdfLink paper={paper} kind="answer" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
