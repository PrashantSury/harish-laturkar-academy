"use client";

import { useState, type ReactNode } from "react";
import { Download, FileText } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { examCategories, examLabels, type ExamCategory, type Quiz, type StudyMaterial } from "@/data/academy-resources";
import { resourceCopy } from "@/data/resource-copy";
import { paperCopy } from "@/data/pyq";
import QuizAttempt from "./QuizAttempt";

type Resource = { exam_category: ExamCategory };

function Catalog<T extends Resource>({
  title, intro, resources, empty, headerAction, children,
}: {
  title: string;
  intro: string;
  resources: T[] | null;
  empty: string;
  headerAction?: ReactNode;
  children: (items: T[]) => ReactNode;
}) {
  const { lang } = useLanguage();
  const copy = resourceCopy[lang];
  const [category, setCategory] = useState<ExamCategory | "all">("all");
  const matches = resources?.filter((item) => category === "all" || item.exam_category === category);

  return (
    <>
      <header className="academy-hero border-b border-line">
        <div className="shell py-12 text-center sm:py-16">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 text-lg text-muted">{intro}</p>
          {headerAction}
        </div>
      </header>
      <div className="shell py-8 sm:py-10">
        {matches ? (
          <>
            <fieldset className="mb-6">
              <legend className="mb-2 text-sm font-semibold text-muted">{copy.exam}</legend>
              <div className="flex flex-wrap gap-2">
                {(["all", ...examCategories] as const).map((value) => (
                  <button key={value} type="button" onClick={() => setCategory(value)} aria-pressed={category === value} className="min-h-11 rounded-lg border border-line px-3 text-sm font-semibold hover:bg-tint-strong aria-pressed:border-highlight/50 aria-pressed:text-highlight">
                    {value === "all" ? copy.all : examLabels[lang][value]}
                  </button>
                ))}
              </div>
            </fieldset>
            {matches.length ? children(matches) : <p role="status" className="text-muted">{empty}</p>}
          </>
        ) : <p role="status" className="text-muted">{copy.unavailable}</p>}
      </div>
    </>
  );
}

export function StudyVault({ materials }: { materials: StudyMaterial[] | null }) {
  const { lang } = useLanguage();
  const copy = resourceCopy[lang];
  return (
    <Catalog title={copy.vault} intro={copy.vaultIntro} resources={materials} empty={copy.noMaterials}>
      {(items) => (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="flex h-full flex-col gap-3 rounded-xl border border-line bg-card p-5">
              <FileText size={24} className="text-highlight" aria-hidden="true" />
              <div>
                <p className="text-sm text-muted">{examLabels[lang][item.exam_category]} · {item.subject}</p>
                <h2 className="mt-1 text-lg font-semibold wrap-break-word">{item.title}</h2>
              </div>
              <a href={item.file_url} download aria-label={`${copy.pdf} · ${item.title}`} className="button button-outline mt-auto self-start">
                <Download size={17} aria-hidden="true" />{copy.pdf}
              </a>
            </li>
          ))}
        </ul>
      )}
    </Catalog>
  );
}

export function PracticeCatalog({ quizzes, children }: { quizzes: Quiz[] | null; children?: ReactNode }) {
  const { lang } = useLanguage();
  const copy = resourceCopy[lang];
  const [selected, setSelected] = useState<{ quiz: Quiz; deadline: number } | null>(null);
  if (selected) return <QuizAttempt key={selected.quiz.id} quiz={selected.quiz} deadline={selected.deadline} onExit={() => setSelected(null)} />;

  return (
    <>
      <Catalog title={copy.quizzes} intro={copy.quizIntro} resources={quizzes} empty={copy.noQuizzes}
        headerAction={children && <a href="#previous-year-papers" className="button button-outline mt-5">{paperCopy[lang].heading}</a>}>
        {(items) => (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((quiz) => (
              <li key={quiz.id} className="flex flex-col gap-3 rounded-xl border border-line bg-card p-5">
                <p className="text-sm text-highlight">{examLabels[lang][quiz.exam_category]}</p>
                <h2 className="text-lg font-semibold wrap-break-word">{quiz.title}</h2>
                <p className="text-sm text-muted">{copy.duration(quiz.questions_json.questions.length, quiz.questions_json.duration_minutes)}</p>
                <button type="button" onClick={() => setSelected({ quiz, deadline: Date.now() + quiz.questions_json.duration_minutes * 60_000 })} className="button button-primary mt-auto self-start">{copy.start}</button>
              </li>
            ))}
          </ul>
        )}
      </Catalog>
      {children}
    </>
  );
}
