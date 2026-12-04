"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ListVideo, Play, Search } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { youtubeUrl } from "@/data/content";
import { lectureCopy } from "@/data/lecture-copy";
import { getLectureFilters, normalizeLectureText, type Exam, type Lecture, type LecturePlaylist, type Subject } from "@/data/lectures";

type LibraryProps = {
  lectures: Lecture[] | null;
  playlists: LecturePlaylist[] | null;
};

type FilterOptions<T extends string> = Record<T, string>;

function FilterGroup<T extends string>({
  label, options, selected, onSelect,
}: {
  label: string;
  options: FilterOptions<T>;
  selected: T;
  onSelect: (value: T) => void;
}) {
  const values = Object.keys(options) as T[];
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-medium text-muted">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={selected === value}
            onClick={() => onSelect(value)}
            className="min-h-11 rounded-lg border border-line px-3 text-sm font-semibold text-foreground hover:bg-tint-strong aria-pressed:border-highlight/50 aria-pressed:bg-highlight/10 aria-pressed:text-highlight"
          >
            {options[value]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function LectureLibraryWithFilters(props: LibraryProps) {
  const params = useSearchParams();
  const { exam, subject } = getLectureFilters(params.get("exam"), params.get("subject"));
  return <LectureLibrary key={`${exam}:${subject}`} {...props} initialExam={exam} initialSubject={subject} />;
}

export default function LectureLibrary({
  lectures, playlists, initialExam = "all", initialSubject = "all",
}: LibraryProps & { initialExam?: Exam | "all"; initialSubject?: Subject | "all" }) {
  const { lang } = useLanguage();
  const copy = lectureCopy[lang];
  const [query, setQuery] = useState("");
  const [exam, setExam] = useState<Exam | "all">(initialExam);
  const [subject, setSubject] = useState<Subject | "all">(initialSubject);
  const terms = normalizeLectureText(query).trim().split(/\s+/u).filter(Boolean);
  const matches = lectures?.filter((lecture) => {
    if (exam !== "all" && !lecture.exams.includes(exam)) return false;
    if (subject !== "all" && !lecture.subjects.includes(subject)) return false;
    if (!terms.length) return true;
    const text = normalizeLectureText(`${lecture.title} ${lecture.description}`);
    return terms.every((term) => text.includes(term));
  });

  function resetFilters() {
    setQuery("");
    setExam("all");
    setSubject("all");
  }

  return (
    <>
      <header className="academy-hero border-b border-line">
        <div className="shell py-14 text-center sm:py-20">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-foreground sm:text-6xl">{copy.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-muted">{copy.intro}</p>
        </div>
      </header>

      <div className="shell space-y-12 py-9 sm:py-12">
        {matches ? (
          <section aria-label={copy.search}>
            <div className="space-y-5 rounded-xl border border-line bg-card p-4 sm:p-6">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-muted">{copy.search}</span>
                <span className="relative block max-w-2xl">
                  <Search className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" size={19} aria-hidden="true" />
                  <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.placeholder} className="min-h-12 w-full rounded-lg border border-line bg-panel py-2 pr-3 pl-10 text-foreground placeholder:text-muted" />
                </span>
              </label>
              <div className="flex flex-wrap gap-x-8 gap-y-5">
                <FilterGroup label={copy.exam} options={copy.exams} selected={exam} onSelect={setExam} />
                <FilterGroup label={copy.subject} options={copy.subjects} selected={subject} onSelect={setSubject} />
              </div>
            </div>

            <p aria-live="polite" className="mt-5 mb-4 text-sm text-muted">{copy.resultCount(matches.length)}</p>
            {matches.length ? (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {matches.map((lecture) => (
                  <li key={lecture.id}>
                    <Link href={`/lectures/${lecture.id}`} prefetch={false} className="group block h-full overflow-hidden rounded-xl border border-line bg-card hover:border-line-strong">
                      <div className="relative aspect-video bg-surface">
                        <Image unoptimized src={`https://i.ytimg.com/vi/${lecture.id}/mqdefault.jpg`} alt="" width={320} height={180} className="h-full w-full object-cover" />
                        <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-neutral-950/85 text-white group-hover:bg-black">
                          <Play size={18} aria-hidden="true" />
                        </span>
                      </div>
                      <div className="p-4">
                        <h2 className="font-semibold wrap-break-word text-foreground">{lecture.title}</h2>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {[...lecture.exams.map((key) => copy.exams[key]), ...lecture.subjects.map((key) => copy.subjects[key])].map((label) => (
                            <span key={label} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">{label}</span>
                          ))}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border border-line p-5">
                <p>{copy.noResults}</p>
                {(query || exam !== "all" || subject !== "all") && (
                  <button type="button" onClick={resetFilters} className="mt-3 min-h-11 text-sm font-semibold text-highlight underline underline-offset-4">{copy.reset}</button>
                )}
              </div>
            )}
          </section>
        ) : (
          <div role="status" className="rounded-xl border border-line p-5">
            <p>{copy.unavailable}</p>
            <a href={youtubeUrl} className="button button-outline mt-4">{copy.channel}</a>
          </div>
        )}

        {playlists === null || playlists.length > 0 ? (
          <section aria-labelledby="lecture-playlists">
            <h2 id="lecture-playlists" className="mb-4 text-2xl font-medium">{copy.playlists}</h2>
            {playlists ? (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {playlists.map((playlist) => (
                  <li key={playlist.id}>
                    <a href={`https://www.youtube.com/playlist?list=${playlist.id}`} className="flex h-full gap-3 rounded-xl border border-line bg-card p-4 hover:border-line-strong">
                      <ListVideo className="mt-0.5 shrink-0 text-highlight" size={23} aria-hidden="true" />
                      <span className="min-w-0 font-semibold wrap-break-word text-foreground">
                        {playlist.title}
                        <span className="mt-1 block text-sm font-normal text-muted">{copy.playlistCount(playlist.videoCount)}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : <p className="text-muted">{copy.playlistsUnavailable}</p>}
          </section>
        ) : null}
      </div>
    </>
  );
}