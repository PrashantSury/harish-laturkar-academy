"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { paperCopy, type Paper, type PdfKind } from "@/data/pyq";
import { printPaper } from "@/lib/pdfGenerator";

export default function PaperPrint({ paper, kind, autoPrint }: { paper: Paper; kind: PdfKind; autoPrint?: boolean }) {
  const { lang } = useLanguage();
  const copy = paperCopy[lang];
  const printed = useRef(false);
  useEffect(() => {
    if (!autoPrint || printed.current) return;
    printed.current = true;
    void printPaper(paper, kind, lang);
  }, [autoPrint, paper, kind, lang]);
  return (
    <article className="pyq-print shell py-8" lang={lang}>
      <div className="mb-6 flex flex-wrap gap-3 print:hidden">
        <Link className="button button-outline" href={`/online-test?class=${paper.exam_class}#previous-year-papers`}>{copy.back}</Link>
        <button className="button button-primary" type="button" onClick={() => void printPaper(paper, kind, lang)}>{copy.print}</button>
      </div>
      <header className="border-b border-line pb-5">
        <p className="text-sm font-semibold">{lang === "mr" ? "हरीश लातूरकर अकॅडमी" : "Harish Laturkar Academy"}</p>
        <h1 className="mt-2 text-3xl font-semibold">{paper[`title_${lang}`]}</h1>
        <h2 className="mt-2 text-lg">{copy[kind]}</h2>
        <p className="mt-2 text-sm">{copy.sample}</p>
        {kind === "question" && <p className="mt-2 text-sm">{paper.duration_minutes} {copy.duration} · {copy.sampleInstructions}</p>}
      </header>
      <ol className="mt-5 space-y-5">
        {paper.questions_json.map((question, index) => (
          <li className="break-inside-avoid border-b border-line pb-4" key={index}>
            <h3 className="font-semibold">{index + 1}. {question.prompt[lang]}</h3>
            {kind === "question" ? <ol className="mt-1 ml-5 list-[upper-alpha] space-y-1">
              {question.options.map((option, optionIndex) => <li key={optionIndex}>{option[lang]}</li>)}
            </ol> : <div className="mt-1 space-y-1">
              <p className="font-semibold">{String.fromCharCode(65 + question.correct_index)}. {question.options[question.correct_index][lang]}</p>
              <p>{question.explanation[lang]}</p>
            </div>}
          </li>
        ))}
      </ol>
    </article>
  );
}
