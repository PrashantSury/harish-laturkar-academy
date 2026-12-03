"use client";

import {
  BookOpen, Brain, Calculator, ClipboardList, FileText, GraduationCap,
  MessageCircle, Play, Video,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getWhatsAppUrl, youtubeUrl } from "@/data/content";

const stats = [
  { icon: Play, tone: "bg-indigo-100 text-indigo-700" },
  { icon: Brain, tone: "bg-violet-100 text-violet-800" },
  { icon: Video, tone: "bg-sky-100 text-sky-800" },
  { icon: FileText, tone: "bg-emerald-100 text-emerald-800" },
];

const courseStyles = [
  { icon: GraduationCap, stripe: "border-t-indigo-500", tone: "bg-indigo-100 text-indigo-800" },
  { icon: ClipboardList, stripe: "border-t-violet-500", tone: "bg-violet-100 text-violet-800" },
  { icon: BookOpen, stripe: "border-t-sky-500", tone: "bg-sky-100 text-sky-800" },
  { icon: Calculator, stripe: "border-t-emerald-500", tone: "bg-emerald-100 text-emerald-800" },
];

export default function HomePage() {
  const { copy } = useLanguage();

  return (
    <>
      <section id="home" aria-labelledby="hero-title" className="relative overflow-hidden bg-linear-to-br from-indigo-950 via-indigo-900 to-indigo-700 text-white">
        <div className="shell relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:py-24">
          <div className="relative z-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-300/35 bg-white/10 px-3.5 py-2 text-sm font-semibold text-indigo-50">
              <GraduationCap size={18} aria-hidden="true" />{copy.heroBadge}
            </p>
            <h1 id="hero-title" className="mt-6 text-4xl leading-[1.17] font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {copy.headline}<span className="mt-2 block text-amber-300">{copy.highlight}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-indigo-100 sm:text-lg">{copy.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={getWhatsAppUrl(copy.messages.live)} className="button bg-amber-300 px-5 text-indigo-950 hover:bg-amber-200">
                <Video size={19} aria-hidden="true" />{copy.join}
              </a>
              <a href={youtubeUrl} className="button border border-indigo-200/50 bg-white/10 px-5 text-white hover:bg-white/20">
                <Play size={18} aria-hidden="true" />{copy.watchFree}
              </a>
            </div>
          </div>
          <div className="relative hidden min-h-80 place-items-center lg:grid" aria-hidden="true">
            <div className="hero-grid absolute -inset-16" />
            <div className="absolute size-62 rotate-12 rounded-[2.5rem] border border-indigo-200/35 bg-indigo-400/20" />
            <div className="relative grid size-57 -rotate-8 place-items-center rounded-[2rem] border border-white/30 bg-indigo-500/30 text-indigo-100 shadow-2xl backdrop-blur-sm">
              <BookOpen size={100} strokeWidth={1.2} />
              <span className="absolute -top-5 -right-8 grid size-17 rotate-12 place-items-center rounded-2xl bg-amber-300 text-indigo-950 shadow-lg"><Calculator size={32} /></span>
              <span className="absolute -bottom-4 -left-8 grid size-16 -rotate-6 place-items-center rounded-2xl bg-indigo-100 text-indigo-800 shadow-lg"><Brain size={30} /></span>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-slate-200 bg-white">
        <ul className="shell grid grid-cols-2 gap-x-4 gap-y-5 py-6 sm:gap-x-6 lg:grid-cols-4">
          {stats.map(({ icon: Icon, tone }, index) => (
            <li key={index} className="flex items-center gap-2.5 text-sm leading-snug font-semibold text-slate-800 sm:gap-3 sm:text-base">
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-11 ${tone}`}><Icon size={20} aria-hidden="true" /></span>
              {copy.stats[index]}
            </li>
          ))}
        </ul>
      </div>

      <section id="courses" aria-labelledby="courses-title" className="shell py-13 sm:py-17">
        <h2 id="courses-title" className="text-3xl font-bold tracking-tight sm:text-4xl">{copy.coursesTitle}</h2>
        <p className="mt-3 text-slate-600">{copy.coursesIntro}</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {copy.courses.map((course, index) => {
            const { icon: Icon, stripe, tone } = courseStyles[index];
            return (
              <article key={index} className={`flex flex-col rounded-2xl border border-t-4 border-slate-200 bg-white p-5 shadow-sm ${stripe}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`grid size-11 place-items-center rounded-xl ${tone}`}><Icon size={23} aria-hidden="true" /></span>
                  <span className={`rounded-full px-3 py-1 text-sm font-bold ${tone}`}>{course.badge}</span>
                </div>
                <h3 className="mt-5 text-xl leading-snug font-bold tracking-tight">{course.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{course.description}</p>
                <ul className="mt-4 mb-5 flex flex-wrap gap-1.5">
                  {course.subjects.map((subject) => (
                    <li key={subject} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{copy.subjects[subject]}</li>
                  ))}
                </ul>
                <div className="mt-auto grid gap-2">
                  <a href={getWhatsAppUrl(copy.messages.course(course.title))} aria-label={`${copy.enquire} · ${course.title}`} className="button button-indigo">
                    <MessageCircle size={17} aria-hidden="true" />{copy.enquire}
                  </a>
                  <a href={youtubeUrl} className="button border border-slate-200 text-slate-700 hover:bg-slate-100">
                    <Play size={16} aria-hidden="true" />{copy.watch}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="live-classes" aria-labelledby="live-title" className="shell pb-13 sm:pb-17">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-indigo-200 bg-indigo-100 px-5 py-7 sm:px-9 sm:py-10">
          <div>
            <h2 id="live-title" className="text-2xl leading-tight font-bold tracking-tight text-indigo-950 sm:text-3xl">{copy.parentTitle}</h2>
            <p className="mt-3 text-slate-700">{copy.parentCopy}</p>
          </div>
          <a href={getWhatsAppUrl(copy.messages.parents)} className="button bg-emerald-700 px-5 text-white hover:bg-emerald-800">
            <MessageCircle size={19} aria-hidden="true" />{copy.whatsapp}
          </a>
        </div>
      </section>
    </>
  );
}