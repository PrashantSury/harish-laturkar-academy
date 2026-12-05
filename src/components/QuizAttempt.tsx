"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Clock3 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { calculateScore, secondsRemaining, type Quiz } from "@/data/academy-resources";
import { resourceCopy } from "@/data/resource-copy";

export default function QuizAttempt({ quiz, deadline, onExit, examMode }: {
  quiz: Pick<Quiz, "title" | "questions_json">;
  deadline: number;
  onExit: () => void;
  examMode?: { pointsPerQuestion: number; resultAction: ReactNode; backLabel: string };
}) {
  const { lang } = useLanguage();
  const copy = resourceCopy[lang];
  const { questions, duration_minutes } = quiz.questions_json;
  const [seconds, setSeconds] = useState(duration_minutes * 60);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState<"submitted" | "expired" | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const question = questions[index];
  const [marked, setMarked] = useState<Record<number, boolean>>({});
  const mr = lang === "mr";
  const answered = Object.keys(answers).length;
  const correct = calculateScore(questions, answers);
  const accuracy = answered ? Math.round(correct * 100 / answered) : 0;

  useEffect(() => {
    if (finished) {
      resultHeading.current?.focus();
      return;
    }

    function tick() {
      const remaining = secondsRemaining(deadline, Date.now());
      setSeconds(remaining);
      if (!remaining) setFinished("expired");
    }

    const clock = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(clock);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [deadline, finished]);

  function choose(option: number, now: number) {
    if (now >= deadline) {
      setFinished("expired");
      return;
    }
    setAnswers((current) => ({ ...current, [index]: option }));
  }

  const timer = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <div className="shell py-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-3xl font-semibold wrap-break-word">{quiz.title}</h1>
        {finished ? (
          <section aria-labelledby="quiz-results">
            <div className="rounded-xl border border-line bg-tint p-5 sm:p-7">
              <h2 id="quiz-results" ref={resultHeading} tabIndex={-1} className="text-2xl font-semibold">{copy.result}</h2>
              <p className="mt-3 text-xl text-highlight">{copy.score(calculateScore(questions, answers), questions.length)}</p>
              {finished === "expired" && <p className="mt-2 text-muted">{copy.expired}</p>}
              {examMode && (
                <p className="mt-2 text-muted">
                  {mr ? "सराव गुण" : "Practice marks"} {correct * examMode.pointsPerQuestion}/{questions.length * examMode.pointsPerQuestion} · {mr ? "अचूकता" : "Accuracy"} {accuracy}% · {copy.answered(answered, questions.length)}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={onExit} className="button button-outline">{examMode?.backLabel ?? copy.back}</button>
                {examMode?.resultAction}
              </div>
            </div>
            <h3 className="mt-7 mb-3 text-xl font-semibold">{copy.review}</h3>
            <ol className="grid gap-3">
              {questions.map((item, position) => (
                <li key={position} className="rounded-xl border border-line p-5">
                  <h4 className="font-semibold">{position + 1}. {item.prompt[lang]}</h4>
                  <p className="mt-2 text-sm text-muted">{copy.yourAnswer} · {item.options[answers[position]]?.[lang] ?? copy.noAnswer}</p>
                  <p className="mt-1 text-sm font-semibold text-success">{copy.correct} · {item.options[item.correct_index][lang]}</p>
                  <p className="mt-3 leading-relaxed whitespace-pre-wrap text-foreground">{item.explanation[lang]}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <section className="rounded-xl border border-line bg-card p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
              <p aria-live="polite">{copy.answered(Object.keys(answers).length, questions.length)}</p>
              <span className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-highlight">
                <Clock3 size={17} aria-hidden="true" />
                {copy.time} <span role="timer" className="font-semibold tabular-nums">{timer}</span>
              </span>
            </div>
            {examMode && (
              <section className="mt-5 space-y-2" aria-label={mr ? "प्रश्न निवड" : "Question palette"}>
                <p className="text-sm text-muted">{mr ? "✓ उत्तर दिले · ○ बाकी · ★ पुनरावलोकन" : "✓ Answered · ○ Unanswered · ★ Marked for review"}</p>
                <div className="flex flex-wrap gap-2">
                  {questions.map((_, position) => {
                    const state = marked[position] ? "★" : answers[position] !== undefined ? "✓" : "○";
                    const status = marked[position] ? (mr ? "पुनरावलोकन" : "Marked for review") : answers[position] !== undefined ? (mr ? "उत्तर दिले" : "Answered") : (mr ? "बाकी" : "Unanswered");
                    return <button key={position} type="button" aria-current={position === index ? "step" : undefined} aria-label={`${copy.progress(position + 1, questions.length)} · ${status}`} className="min-h-11 rounded-lg border border-line px-3 aria-[current=step]:bg-tint-strong" onClick={() => setIndex(position)}>{position + 1} {state}</button>;
                  })}
                </div>
                <button type="button" aria-pressed={Boolean(marked[index])} className="button button-outline" onClick={() => setMarked({ ...marked, [index]: !marked[index] })}>{mr ? "पुनरावलोकनासाठी चिन्हांकित करा" : "Mark for review"}</button>
              </section>
            )}
            <form onSubmit={(event) => {
              event.preventDefault();
              setFinished(Date.now() >= deadline ? "expired" : "submitted");
            }}>
              <fieldset className="mt-6">
                <legend className="mb-4 text-lg font-semibold">
                  <span className="mb-2 block text-sm font-medium text-muted">{copy.progress(index + 1, questions.length)}</span>
                  {question.prompt[lang]}
                </legend>
                <div className="grid gap-2">
                  {question.options.map((option, position) => (
                    <label key={position} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-line p-3 has-checked:border-highlight/55 has-checked:bg-tint">
                      <input type="radio" name="answer" checked={answers[index] === position} onChange={() => choose(position, Date.now())} className="size-4 shrink-0 accent-highlight" />
                      <span className="wrap-break-word">{option[lang]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="mt-6 flex flex-wrap gap-2">
                <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)} className="button button-outline disabled:opacity-40">{copy.previous}</button>
                <button type="button" disabled={index === questions.length - 1} onClick={() => setIndex(index + 1)} className="button button-outline disabled:opacity-40">{copy.next}</button>
                <button type="submit" className="button button-primary sm:ml-auto">{copy.finish}</button>
              </div>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}