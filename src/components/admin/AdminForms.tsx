"use client";

import { useLanguage } from "@/context/LanguageContext";
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { attachPaperPdfs, addQuiz, saveBatch, signIn, uploadPdf } from "@/app/admin/actions";
import { examCategories, examLabels, MAX_DURATION_MINUTES, MAX_QUESTIONS, type ExamCategory, type LiveBatch } from "@/data/academy-resources";

const inputClass = "mt-1 min-h-11 w-full rounded-lg border border-line bg-panel px-3 py-2 text-foreground";
const labelClass = "block min-w-0 text-sm font-medium text-foreground";
type Result = { status: "idle" | "success" | "error"; message: string; messageMr?: string };
type Action = (state: Result, data: FormData) => Promise<Result>;

function AdminForm({
  action, children, submit, resetOnSuccess = false, onReset,
}: {
  action: Action;
  children: ReactNode;
  submit: string;
  resetOnSuccess?: boolean;
  onReset?: () => void;
}) {
  const { lang } = useLanguage();
  const [result, run, pending] = useActionState<Result, FormData>(action, { status: "idle", message: "" });
  const form = useRef<HTMLFormElement>(null);
  const lastReset = useRef<Result>(null);

  useEffect(() => {
    if (resetOnSuccess && result.status === "success" && lastReset.current !== result) {
      lastReset.current = result;
      form.current?.reset();
      onReset?.();
    }
  }, [result, resetOnSuccess, onReset]);

  return (
    <form ref={form} className="space-y-4" onSubmit={(event) => {
      event.preventDefault();
      if (pending) return;
      const data = new FormData(event.currentTarget);
      startTransition(() => run(data));
    }}>
      <fieldset disabled={pending} className="min-w-0 space-y-4">{children}</fieldset>
      <button type="submit" disabled={pending} className="button button-primary disabled:opacity-50">{pending ? "Saving…" : submit}</button>
      {result.message && <p role={result.status === "error" ? "alert" : "status"} className={result.status === "error" ? "text-sm text-error" : "text-sm text-success"}>{lang === "mr" ? result.messageMr ?? result.message : result.message}</p>}
    </form>
  );
}

function ExamField({ initial }: { initial?: ExamCategory }) {
  return (
    <label className={labelClass}>Class / Exam
      <select name="exam" className={inputClass} defaultValue={initial ?? ""} required>
        <option value="" disabled>Choose an exam</option>
        {examCategories.map((category) => <option key={category} value={category}>{examLabels.en[category]}</option>)}
      </select>
    </label>
  );
}

export function TeacherLoginForm() {
  return (
    <AdminForm action={signIn} submit="Sign in">
      <label className={labelClass}>Email<input className={inputClass} type="email" name="email" autoComplete="username" required /></label>
      <label className={labelClass}>Password<input className={inputClass} type="password" name="password" autoComplete="current-password" required /></label>
    </AdminForm>
  );
}

export function PdfUploadForm() {
  return (
    <AdminForm action={uploadPdf} submit="Publish PDF" resetOnSuccess>
      <label className={labelClass}>Title<input className={inputClass} name="title" maxLength={160} placeholder="e.g. NMMS 2025 answer key" required /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <ExamField />
        <label className={labelClass}>Subject<input className={inputClass} name="subject" maxLength={80} required /></label>
      </div>
      <label className={labelClass}>PDF file (up to 4 MB)<input className={inputClass} name="pdf" type="file" accept="application/pdf,.pdf" required /></label>
    </AdminForm>
  );
}

function BilingualFields({ name, label, limit, multiline }: { name: string; label: string; limit: number; multiline?: boolean }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {(["mr", "en"] as const).map((lang) => (
        <label key={lang} className={labelClass}>{label} ({lang === "mr" ? "मराठी" : "English"})
          {multiline
            ? <textarea className={inputClass} rows={2} name={`${name}-${lang}`} maxLength={limit} lang={lang} required />
            : <input className={inputClass} name={`${name}-${lang}`} maxLength={limit} lang={lang} required />}
        </label>
      ))}
    </div>
  );
}

export function QuizEditor() {
  const [count, setCount] = useState(1);

  return (
    <AdminForm action={addQuiz} submit="Publish quiz" resetOnSuccess onReset={() => setCount(1)}>
      <input type="hidden" name="questionCount" value={count} />
      <label className={labelClass}>Quiz title<input className={inputClass} name="title" maxLength={160} required /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <ExamField />
        <label className={labelClass}>Time limit (minutes)<input className={inputClass} type="number" name="minutes" min={1} max={MAX_DURATION_MINUTES} defaultValue={10} required /></label>
      </div>
      {Array.from({ length: count }, (_, index) => (
        <fieldset key={index} className="space-y-3 rounded-xl border border-line p-3 sm:p-4">
          <legend className="px-2 font-semibold">Question {index + 1}</legend>
          <BilingualFields name={`prompt-${index}`} label="Question" limit={1000} multiline />
          {Array.from({ length: 4 }, (_, option) => (
            <BilingualFields key={option} name={`option-${index}-${option}`} label={`Option ${option + 1}`} limit={400} />
          ))}
          <label className={labelClass}>Correct option
            <select className={inputClass} name={`correct-${index}`} defaultValue="" required>
              <option value="" disabled>Choose an option</option>
              {[0, 1, 2, 3].map((option) => <option key={option} value={option}>Option {option + 1}</option>)}
            </select>
          </label>
          <BilingualFields name={`explanation-${index}`} label="Explanation" limit={1500} multiline />
        </fieldset>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={count >= MAX_QUESTIONS} onClick={() => setCount((value) => value + 1)} className="button button-outline disabled:opacity-40">Add question</button>
        <button type="button" disabled={count <= 1} onClick={() => setCount((value) => value - 1)} className="button button-outline disabled:opacity-40">Remove last question</button>
      </div>
    </AdminForm>
  );
}

export function BatchEditor({ batch }: { batch?: LiveBatch }) {
  return (
    <AdminForm action={saveBatch} submit={batch ? "Save changes" : "Create batch"} resetOnSuccess={!batch}>
      {batch && <input type="hidden" name="id" value={batch.id} />}
      <label className={labelClass}>Batch name<input className={inputClass} name="batchName" maxLength={160} defaultValue={batch?.batch_name} required /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <ExamField initial={batch?.target_exam} />
        <label className={labelClass}>Fee (₹)<input className={inputClass} type="number" name="fee" min={0} max={99999999.99} step="0.01" defaultValue={batch?.fee ?? 0} required /></label>
      </div>
      <label className={labelClass}>Timing (include time zone)<input className={inputClass} name="timing" maxLength={160} defaultValue={batch?.timing} required /></label>
      <label className={labelClass}>Syllabus coverage (मराठी)<textarea className={inputClass} name="syllabusMr" rows={3} maxLength={2000} lang="mr" defaultValue={batch?.syllabus_mr} required /></label>
      <label className={labelClass}>Syllabus coverage (English)<textarea className={inputClass} name="syllabusEn" rows={3} maxLength={2000} lang="en" defaultValue={batch?.syllabus_en} required /></label>
      <label className={labelClass}>Zoom link or meeting details<textarea className={inputClass} name="zoom" rows={3} maxLength={1000} defaultValue={batch?.zoom_info} /></label>
      <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={batch?.is_active ?? true} /> Active batch</label>
    </AdminForm>
  );
}
export function PyqUploadForm({ papers }: { papers: { id: string; title_en: string; title_mr: string }[] }) {
  const { lang } = useLanguage();
  const mr = lang === "mr";
  if (!papers.length) return <p className="text-muted">{mr ? "प्रश्नपत्रिका उपलब्ध नाहीत." : "No papers available. Apply the PYQ migration first."}</p>;
  return (
    <AdminForm action={attachPaperPdfs} submit={mr ? "PDF जतन करा" : "Attach PDFs"} resetOnSuccess>
      <label className={labelClass}>{mr ? "प्रश्नपत्रिका" : "Paper"}
        <select name="paperId" className={inputClass} defaultValue="" required>
          <option value="" disabled>{mr ? "प्रश्नपत्रिका निवडा" : "Choose a paper"}</option>
          {papers.map((paper) => <option key={paper.id} value={paper.id}>{paper[`title_${lang}`]}</option>)}
        </select>
      </label>
      <label className={labelClass}>{mr ? "प्रश्नपत्रिका PDF" : "Question Paper PDF"}<input className={inputClass} name="question_pdf_url" type="file" accept="application/pdf,.pdf" /></label>
      <label className={labelClass}>{mr ? "उत्तरतालिका PDF" : "Answer Key PDF"}<input className={inputClass} name="answer_key_pdf_url" type="file" accept="application/pdf,.pdf" /></label>
      <p className="text-sm text-muted">{mr ? "एका वेळी एकत्रित ४ MB पर्यंत PDF अपलोड करा." : "Upload up to 4 MB total per submission."}</p>
    </AdminForm>
  );
}
