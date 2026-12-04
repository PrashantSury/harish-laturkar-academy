"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { CalendarClock, MessageCircle, X } from "lucide-react";
import { enrollInBatch } from "@/app/live-classes/actions";
import { useLanguage } from "@/context/LanguageContext";
import { examLabels } from "@/data/academy-resources";
import { districtSuggestions, studentStandards, type EnrollmentResult, type PublicBatch } from "@/data/live-classes";
import { liveCopy } from "@/data/live-copy";

const inputClass = "mt-1 min-h-11 w-full rounded-lg border border-white/20 bg-neutral-950 px-3 py-2 text-neutral-100";
const labelClass = "block text-sm font-medium text-neutral-200";

function EnrollmentDialog({ batch, onClose }: { batch: PublicBatch; onClose: () => void }) {
  const { lang } = useLanguage();
  const copy = liveCopy[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const student = useRef<HTMLInputElement>(null);
  const [state, enroll, pending] = useActionState<EnrollmentResult, FormData>(enrollInBatch, { status: "idle" });

  useEffect(() => {
    const modal = dialog.current;
    if (modal && !modal.open) {
      modal.showModal();
      student.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (state.status === "saved") window.location.assign(state.whatsappUrl);
  }, [state]);

  const problem = state.status === "invalid" ? copy.invalid
    : state.status === "closed" ? copy.closed
    : state.status === "unavailable" ? copy.submitError : null;

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onCancel={(event) => { if (pending) event.preventDefault(); }}
      aria-labelledby="enrollment-heading"
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(calc(100%-2rem),32rem)] overflow-y-auto rounded-2xl border border-orange-50/20 bg-neutral-900 p-5 text-neutral-100 backdrop:bg-black/75 sm:p-6"
    >
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 id="enrollment-heading" className="text-xl leading-tight font-semibold">{copy.enroll}</h2>
          <p className="mt-1 text-sm text-neutral-300">{batch.batch_name}</p>
        </div>
        <button type="button" onClick={() => dialog.current?.close()} disabled={pending} aria-label={copy.close} className="grid size-11 shrink-0 place-items-center rounded-lg border border-white/15 hover:bg-white/10 disabled:opacity-40">
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      {state.status === "saved" ? (
        <div role="status">
          <p className="mb-4">{copy.saved}</p>
          <a href={state.whatsappUrl} className="button button-primary"><MessageCircle size={17} aria-hidden="true" />{copy.continue}</a>
        </div>
      ) : (
        <form aria-busy={pending} onSubmit={(event) => {
          event.preventDefault();
          if (pending) return;
          const data = new FormData(event.currentTarget);
          startTransition(() => enroll(data));
        }}>
          <fieldset disabled={pending} className="space-y-4">
            <input type="hidden" name="batch" value={batch.id} />
            <input type="hidden" name="lang" value={lang} />
            <div hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
            <label className={labelClass}>{copy.name}
              <input ref={student} name="studentName" className={inputClass} minLength={2} maxLength={100} autoComplete="off" required />
            </label>
            <label className={labelClass}>{copy.standard}
              <select name="standard" className={inputClass} defaultValue="" required>
                <option value="" disabled>{copy.chooseStandard}</option>
                {studentStandards.map((standard) => (
                  <option key={standard} value={standard}>{examLabels[lang][`class-${standard}`]}</option>
                ))}
              </select>
            </label>
            <label className={labelClass}>{copy.district}
              <input name="district" className={inputClass} list="enrollment-districts" placeholder={copy.districtHint} minLength={2} maxLength={80} required />
              <datalist id="enrollment-districts">
                {districtSuggestions.map(([english, marathi]) => <option key={english} value={lang === "mr" ? marathi : english} />)}
              </datalist>
            </label>
            <label className={labelClass}>{copy.phone}
              <input name="parentWhatsApp" type="tel" autoComplete="tel" className={inputClass} placeholder="+91" maxLength={24} required />
            </label>
          </fieldset>
          <p className="my-4 text-sm leading-relaxed text-neutral-300">{copy.consent}</p>
          {problem && <p role="alert" className="mb-3 text-sm text-red-200">{problem}</p>}
          <button type="submit" disabled={pending} className="button button-primary w-full disabled:opacity-50">
            <MessageCircle size={17} aria-hidden="true" />{pending ? copy.submitting : copy.submit}
          </button>
        </form>
      )}
    </dialog>
  );
}

export default function LiveClasses({ batches }: { batches: PublicBatch[] | null }) {
  const { lang } = useLanguage();
  const copy = liveCopy[lang];
  const [selected, setSelected] = useState<PublicBatch | null>(null);
  const currency = new Intl.NumberFormat(lang === "mr" ? "mr-IN" : "en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0,
  });

  return (
    <>
      <header className="academy-hero border-b border-white/10">
        <div className="shell py-12 text-center sm:py-16">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{copy.heading}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-neutral-300">{copy.intro}</p>
        </div>
      </header>
      <div className="shell py-8 sm:py-12">
        {batches?.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch) => (
              <li key={batch.id} className="flex flex-col gap-4 rounded-xl border border-orange-50/15 bg-white/[0.025] p-5">
                <div>
                  <p className="mb-2 text-sm text-orange-100">{examLabels[lang][batch.target_exam]}</p>
                  <h2 className="text-xl font-semibold wrap-break-word">{batch.batch_name}</h2>
                </div>
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="flex items-center gap-2 font-semibold"><CalendarClock size={17} aria-hidden="true" />{copy.timing}</dt>
                    <dd className="mt-1 wrap-break-word text-neutral-300">{batch.timing}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold">{copy.syllabus}</dt>
                    <dd className="mt-1 leading-relaxed wrap-break-word whitespace-pre-line text-neutral-300">
                      {batch[`syllabus_${lang}`] || batch.syllabus_mr || batch.syllabus_en || copy.syllabusPending}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold">{copy.fee}</dt>
                    <dd className="mt-1 text-neutral-300">{currency.format(batch.fee)}</dd>
                  </div>
                </dl>
                <button type="button" onClick={() => setSelected(batch)} className="button button-primary mt-auto self-start">{copy.enroll}</button>
              </li>
            ))}
          </ul>
        ) : <p role="status" className="text-neutral-300">{batches === null ? copy.unavailable : copy.empty}</p>}
      </div>
      {selected && <EnrollmentDialog batch={selected} onClose={() => setSelected(null)} />}
    </>
  );
}