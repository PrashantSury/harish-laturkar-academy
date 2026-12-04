"use client";

import { useEffect, useRef, useState } from "react";
import { Clock3 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { calculateScore, secondsRemaining, type Quiz } from "@/data/academy-resources";
import { resourceCopy } from "@/data/resource-copy";

export default function QuizAttempt({ quiz, deadline, onExit }: { quiz: Quiz; deadline: number; onExit: () => void }) {
  const { lang } = useLanguage();
  const copy = resourceCopy[lang];
  const { questions, duration_minutes } = quiz.questions_json;
  const [seconds, setSeconds] = useState(duration_minutes * 60);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState<"submitted" | "expired" | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const question = questions[index];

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
            <div className="rounded-xl border border-orange-50/20 bg-white/5 p-5 sm:p-7">
              <h2 id="quiz-results" ref={resultHeading} tabIndex={-1} className="text-2xl font-semibold">{copy.result}</h2>
              <p className="mt-3 text-xl text-orange-100">{copy.score(calculateScore(questions, answers), questions.length)}</p>
              {finished === "expired" && <p className="mt-2 text-neutral-300">{copy.expired}</p>}
              <button type="button" onClick={onExit} className="button button-outline mt-4">{copy.back}</button>
            </div>
            <h3 className="mt-7 mb-3 text-xl font-semibold">{copy.review}</h3>
            <ol className="grid gap-3">
              {questions.map((item, position) => (
                <li key={position} className="rounded-xl border border-orange-50/15 p-5">
                  <h4 className="font-semibold">{position + 1}. {item.prompt[lang]}</h4>
                  <p className="mt-2 text-sm text-neutral-300">{copy.yourAnswer} · {item.options[answers[position]]?.[lang] ?? copy.noAnswer}</p>
                  <p className="mt-1 text-sm font-semibold text-emerald-200">{copy.correct} · {item.options[item.correct_index][lang]}</p>
                  <p className="mt-3 leading-relaxed whitespace-pre-wrap text-neutral-200">{item.explanation[lang]}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : (
          <section className="rounded-xl border border-orange-50/15 bg-white/[0.025] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-neutral-300">
              <p aria-live="polite">{copy.answered(Object.keys(answers).length, questions.length)}</p>
              <span className="inline-flex items-center gap-2 rounded-lg border border-orange-50/20 px-3 py-2 text-orange-100">
                <Clock3 size={17} aria-hidden="true" />
                {copy.time} <span role="timer" className="font-semibold tabular-nums">{timer}</span>
              </span>
            </div>
            <form onSubmit={(event) => {
              event.preventDefault();
              setFinished(Date.now() >= deadline ? "expired" : "submitted");
            }}>
              <fieldset className="mt-6">
                <legend className="mb-4 text-lg font-semibold">
                  <span className="mb-2 block text-sm font-medium text-neutral-400">{copy.progress(index + 1, questions.length)}</span>
                  {question.prompt[lang]}
                </legend>
                <div className="grid gap-2">
                  {question.options.map((option, position) => (
                    <label key={position} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-white/15 p-3 has-checked:border-orange-100/45 has-checked:bg-white/5">
                      <input type="radio" name="answer" checked={answers[index] === position} onChange={() => choose(position, Date.now())} className="size-4 shrink-0 accent-orange-200" />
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