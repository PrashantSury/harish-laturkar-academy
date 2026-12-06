"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import QuizAttempt from "./QuizAttempt";
import PaperPdfLink from "./PaperPdfLink";
import { useLanguage } from "@/context/LanguageContext";
import { paperCopy, type Paper } from "@/data/pyq";

export default function PaperSolve({ paper }: { paper: Paper }) {
  const router = useRouter();
  const { lang } = useLanguage();
  const copy = paperCopy[lang];
  const [deadline, setDeadline] = useState<number | null>(null);
  const back = `/online-test?class=${paper.exam_class}#previous-year-papers`;
  if (deadline !== null) return (
    <QuizAttempt
      quiz={{ title: paper[`title_${lang}`], questions_json: { duration_minutes: paper.duration_minutes, questions: paper.questions_json } }}
      deadline={deadline}
      onExit={() => router.push(back)}
      examMode={{ pointsPerQuestion: paper.exam_class === "nmms" ? 1 : 2, resultAction: <PaperPdfLink paper={paper} kind="answer" />, backLabel: copy.back }}
    />
  );
  return (
    <section className="shell space-y-4 py-10">
      <Link href={back} className="text-highlight underline">{copy.back}</Link>
      <h1 className="text-3xl font-semibold">{paper[`title_${lang}`]}</h1>
      <p className="text-muted">{copy.sample}</p>
      <p>{paper.questions_json.length} {lang === "mr" ? "सराव प्रश्न" : "practice questions"} · {paper.duration_minutes} {copy.duration}</p>
      <button type="button" className="button button-primary" onClick={() => setDeadline(Date.now() + paper.duration_minutes * 60_000)}>{copy.attempt}</button>
    </section>
  );
}
