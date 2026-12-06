"use client";

import {
  BookOpen, Brain, Calculator, ClipboardList, FileText, GraduationCap,
  MessageCircle, Play, Video,
} from "lucide-react";
import Link from "next/link";
import { syllabusIds } from "@/data/syllabus";
import { useLanguage } from "@/context/LanguageContext";
import { getWhatsAppUrl, youtubeUrl } from "@/data/content";

const playlistClass = ["nmms", "7th", "4th-5th", "foundation-all"] as const;
const pyqClass = ["nmms", "7th", "4th-5th", ""] as const;

const stats = [
  { icon: Play, tone: "bg-tint text-highlight" },
  { icon: Brain, tone: "bg-tint text-purple" },
  { icon: Video, tone: "bg-tint text-blue" },
  { icon: FileText, tone: "bg-tint text-success" },
];

const courseStyles = [
  { icon: GraduationCap, tone: "bg-tint text-success" },
  { icon: ClipboardList, tone: "bg-tint text-purple" },
  { icon: BookOpen, tone: "bg-tint text-blue" },
  { icon: Calculator, tone: "bg-tint text-success" },
];

export default function HomePage() {
  const { copy, lang } = useLanguage();

  return (
    <>
      <section id="home" aria-labelledby="hero-title" className="academy-hero border-b border-line">
        <div className="shell relative flex flex-col items-center py-16 text-center sm:py-24 lg:py-28">
          <div className="flex max-w-4xl flex-col items-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/80 px-4 py-2 text-sm font-semibold text-highlight">
              <GraduationCap size={18} aria-hidden="true" />{copy.heroBadge}
            </p>
            <h1 id="hero-title" className="mt-7 text-4xl leading-[1.2] font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              {copy.headline}<span className="mt-2 block text-highlight">{copy.highlight}</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{copy.subtitle}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={getWhatsAppUrl(copy.messages.live)} className="button button-primary px-5">
                <Video size={19} aria-hidden="true" />{copy.join}
              </a>
              <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="button button-outline px-5">
                <Play size={18} aria-hidden="true" />{copy.watchFree}
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-line bg-card">
        <ul className="shell grid grid-cols-2 gap-x-3 gap-y-4 py-5 sm:gap-x-6 lg:grid-cols-4">
          {stats.map(({ icon: Icon, tone }, index) => (
            <li key={index} className="flex items-center gap-2.5 text-sm leading-snug font-semibold text-foreground sm:gap-3 sm:text-base">
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-11 ${tone}`}><Icon size={20} aria-hidden="true" /></span>
              {copy.stats[index]}
            </li>
          ))}
        </ul>
      </div>

      <section id="courses" aria-labelledby="courses-title" className="shell py-14 sm:py-20">
        <h2 id="courses-title" className="text-3xl font-bold tracking-tight sm:text-4xl">{copy.coursesTitle}</h2>
        <p className="mt-3 text-muted">{copy.coursesIntro}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/syllabus" className="button button-outline">{copy.syllabus}</Link>
          <Link href="/study-material" className="button button-outline">{copy.studyMaterial}</Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {copy.courses.map((course, index) => {
            const { icon: Icon, tone } = courseStyles[index];
            return (
              <article key={index} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition-colors hover:border-line-strong">
                <div className={`flex min-h-28 items-start justify-between gap-2 px-5 py-4 ${tone}`}>
                  <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-tint"><Icon size={23} aria-hidden="true" /></span>
                  <span className="rounded-full border border-current/15 bg-tint px-3 py-1 text-sm font-bold">{course.badge}</span>
                </div>
                <h3 className="mx-5 mt-5 text-xl leading-snug font-bold tracking-tight">{course.title}</h3>
                <p className="mx-5 mt-2 leading-relaxed text-muted">{course.description}</p>
                <ul className="mx-5 mt-4 mb-5 flex flex-wrap gap-1.5">
                  {course.subjects.map((subject) => (
                    <li key={subject} className="rounded-full border border-line px-2.5 py-1 text-xs font-semibold text-muted">{copy.subjects[subject]}</li>
                  ))}
                </ul>
                <div className="mx-5 mt-auto mb-5 grid gap-2">
                  <a href={getWhatsAppUrl(copy.messages.course(course.title))} aria-label={`${copy.enquire} · ${course.title}`} className="button button-primary">
                    <MessageCircle size={17} aria-hidden="true" />{copy.enquire}
                  </a>
                  <Link href={`/syllabus?exam=${syllabusIds[index]}`} className="button button-outline">{copy.viewSyllabus}</Link>
                  <Link href={`/online-test?class=${pyqClass[index]}#previous-year-papers`} className="button button-outline">{lang === "mr" ? "मागील प्रश्नपत्रिका" : "2024–25 Papers"}</Link>
                  <Link href={`/lectures?class=${playlistClass[index]}#playlists`} className="button button-outline">{lang === "mr" ? "इयत्तेनुसार प्लेलिस्ट" : "Class playlists"}</Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="live-classes" aria-labelledby="live-title" className="shell pb-14 sm:pb-20">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-line bg-surface px-6 py-9 text-foreground sm:px-10 sm:py-12">
          <div>
            <h2 id="live-title" className="text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl">{copy.parentTitle}</h2>
            <p className="mt-3 text-muted">{copy.parentCopy}</p>
          </div>
          <a href={getWhatsAppUrl(copy.messages.parents)} className="button button-primary px-5">
            <MessageCircle size={19} aria-hidden="true" />{copy.whatsapp}
          </a>
        </div>
      </section>
    </>
  );
}
