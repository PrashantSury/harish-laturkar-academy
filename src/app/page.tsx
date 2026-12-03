"use client";

import {
  BookOpen, Brain, Calculator, ClipboardList, FileText, GraduationCap,
  MessageCircle, Play, Video,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getWhatsAppUrl, youtubeUrl } from "@/data/content";

const stats = [
  { icon: Play, tone: "bg-white/5 text-orange-100" },
  { icon: Brain, tone: "bg-white/5 text-violet-200" },
  { icon: Video, tone: "bg-white/5 text-sky-200" },
  { icon: FileText, tone: "bg-white/5 text-emerald-200" },
];

const courseStyles = [
  { icon: GraduationCap, tone: "bg-white/5 text-emerald-200" },
  { icon: ClipboardList, tone: "bg-white/5 text-violet-200" },
  { icon: BookOpen, tone: "bg-white/5 text-sky-200" },
  { icon: Calculator, tone: "bg-white/5 text-emerald-200" },
];

export default function HomePage() {
  const { copy } = useLanguage();

  return (
    <>
      <section id="home" aria-labelledby="hero-title" className="academy-hero border-b border-white/12">
        <div className="shell relative flex flex-col items-center py-16 text-center sm:py-24 lg:py-28">
          <div className="flex max-w-4xl flex-col items-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-orange-50/20 bg-neutral-950/80 px-4 py-2 text-sm font-semibold text-orange-100">
              <GraduationCap size={18} aria-hidden="true" />{copy.heroBadge}
            </p>
            <h1 id="hero-title" className="mt-7 text-4xl leading-[1.2] font-semibold tracking-tight text-neutral-50 sm:text-6xl lg:text-7xl">
              {copy.headline}<span className="mt-2 block text-orange-100">{copy.highlight}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">{copy.subtitle}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={getWhatsAppUrl(copy.messages.live)} className="button button-primary px-5">
                <Video size={19} aria-hidden="true" />{copy.join}
              </a>
              <a href={youtubeUrl} className="button button-outline px-5">
                <Play size={18} aria-hidden="true" />{copy.watchFree}
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-white/12 bg-white/[0.025]">
        <ul className="shell grid grid-cols-2 gap-x-3 gap-y-4 py-5 sm:gap-x-6 lg:grid-cols-4">
          {stats.map(({ icon: Icon, tone }, index) => (
            <li key={index} className="flex items-center gap-2.5 text-sm leading-snug font-semibold text-neutral-200 sm:gap-3 sm:text-base">
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-11 ${tone}`}><Icon size={20} aria-hidden="true" /></span>
              {copy.stats[index]}
            </li>
          ))}
        </ul>
      </div>

      <section id="courses" aria-labelledby="courses-title" className="shell py-14 sm:py-20">
        <h2 id="courses-title" className="text-3xl font-bold tracking-tight sm:text-4xl">{copy.coursesTitle}</h2>
        <p className="mt-3 text-neutral-400">{copy.coursesIntro}</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {copy.courses.map((course, index) => {
            const { icon: Icon, tone } = courseStyles[index];
            return (
              <article key={index} className="flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-white/[0.025] transition-colors hover:border-orange-50/30">
                <div className={`flex min-h-28 items-start justify-between gap-2 px-5 py-4 ${tone}`}>
                  <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-white/5"><Icon size={23} aria-hidden="true" /></span>
                  <span className="rounded-full border border-current/15 bg-white/5 px-3 py-1 text-sm font-bold">{course.badge}</span>
                </div>
                <h3 className="mx-5 mt-5 text-xl leading-snug font-bold tracking-tight">{course.title}</h3>
                <p className="mx-5 mt-2 leading-relaxed text-neutral-400">{course.description}</p>
                <ul className="mx-5 mt-4 mb-5 flex flex-wrap gap-1.5">
                  {course.subjects.map((subject) => (
                    <li key={subject} className="rounded-full border border-white/12 px-2.5 py-1 text-xs font-semibold text-neutral-300">{copy.subjects[subject]}</li>
                  ))}
                </ul>
                <div className="mx-5 mt-auto mb-5 grid gap-2">
                  <a href={getWhatsAppUrl(copy.messages.course(course.title))} aria-label={`${copy.enquire} · ${course.title}`} className="button button-primary">
                    <MessageCircle size={17} aria-hidden="true" />{copy.enquire}
                  </a>
                  <a href={youtubeUrl} className="button button-outline">
                    <Play size={16} aria-hidden="true" />{copy.watch}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="live-classes" aria-labelledby="live-title" className="shell pb-14 sm:pb-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-orange-50/15 bg-neutral-900 px-6 py-9 text-white sm:px-10 sm:py-12">
          <div>
            <h2 id="live-title" className="text-2xl leading-tight font-bold tracking-tight text-white sm:text-3xl">{copy.parentTitle}</h2>
            <p className="mt-3 text-neutral-300">{copy.parentCopy}</p>
          </div>
          <a href={getWhatsAppUrl(copy.messages.parents)} className="button button-primary px-5">
            <MessageCircle size={19} aria-hidden="true" />{copy.whatsapp}
          </a>
        </div>
      </section>
    </>
  );
}