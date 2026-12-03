"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ListVideo, Play, Search } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { youtubeUrl } from "@/data/content";
import { lectureCopy } from "@/data/lecture-copy";
import { normalizeLectureText, type Exam, type Lecture, type LecturePlaylist, type Subject } from "@/data/lectures";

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
      <legend className="mb-2 text-sm font-medium text-neutral-300">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={selected === value}
            onClick={() => onSelect(value)}
            className="min-h-11 rounded-lg border border-white/15 px-3 text-sm font-semibold text-neutral-200 hover:bg-white/10 aria-pressed:border-orange-100/40 aria-pressed:bg-orange-100/10 aria-pressed:text-orange-100"
          >
            {options[value]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function LectureLibrary({ lectures, playlists }: LibraryProps) {
  const { lang } = useLanguage();
  const copy = lectureCopy[lang];
  const [query, setQuery] = useState("");
  const [exam, setExam] = useState<Exam | "all">("all");
  const [subject, setSubject] = useState<Subject | "all">("all");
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
      <header className="academy-hero border-b border-white/10">
        <div className="shell py-14 text-center sm:py-20">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-neutral-50 sm:text-6xl">{copy.title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-neutral-300">{copy.intro}</p>
        </div>
      </header>

      <div className="shell space-y-12 py-9 sm:py-12">
        {matches ? (
          <section aria-label={copy.search}>
            <div className="space-y-5 rounded-xl border border-orange-50/15 bg-white/[0.025] p-4 sm:p-6">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-neutral-300">{copy.search}</span>
                <span className="relative block max-w-2xl">
                  <Search className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400" size={19} aria-hidden="true" />
                  <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.placeholder} className="min-h-12 w-full rounded-lg border border-white/15 bg-neutral-950 py-2 pr-3 pl-10 text-neutral-100 placeholder:text-neutral-400" />
                </span>
              </label>
              <div className="flex flex-wrap gap-x-8 gap-y-5">
                <FilterGroup label={copy.exam} options={copy.exams} selected={exam} onSelect={setExam} />
                <FilterGroup label={copy.subject} options={copy.subjects} selected={subject} onSelect={setSubject} />
              </div>
            </div>

            <p aria-live="polite" className="mt-5 mb-4 text-sm text-neutral-300">{copy.resultCount(matches.length)}</p>
            {matches.length ? (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {matches.map((lecture) => (
                  <li key={lecture.id}>
                    <Link href={`/lectures/${lecture.id}`} prefetch={false} className="group block h-full overflow-hidden rounded-xl border border-orange-50/15 bg-white/[0.025] hover:border-orange-50/35">
                      <div className="relative aspect-video bg-neutral-900">
                        <Image unoptimized src={`https://i.ytimg.com/vi/${lecture.id}/mqdefault.jpg`} alt="" width={320} height={180} className="h-full w-full object-cover" />
                        <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-neutral-950/85 text-white group-hover:bg-neutral-950">
                          <Play size={18} aria-hidden="true" />
                        </span>
                      </div>
                      <div className="p-4">
                        <h2 className="font-semibold wrap-break-word text-neutral-50">{lecture.title}</h2>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {[...lecture.exams.map((key) => copy.exams[key]), ...lecture.subjects.map((key) => copy.subjects[key])].map((label) => (
                            <span key={label} className="rounded-full border border-orange-50/15 px-2.5 py-1 text-xs text-neutral-300">{label}</span>
                          ))}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border border-orange-50/15 p-5">
                <p>{copy.noResults}</p>
                {(query || exam !== "all" || subject !== "all") && (
                  <button type="button" onClick={resetFilters} className="mt-3 min-h-11 text-sm font-semibold text-orange-100 underline underline-offset-4">{copy.reset}</button>
                )}
              </div>
            )}
          </section>
        ) : (
          <div role="status" className="rounded-xl border border-orange-50/15 p-5">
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
                    <a href={`https://www.youtube.com/playlist?list=${playlist.id}`} className="flex h-full gap-3 rounded-xl border border-orange-50/15 bg-white/[0.025] p-4 hover:border-orange-50/35">
                      <ListVideo className="mt-0.5 shrink-0 text-orange-100" size={23} aria-hidden="true" />
                      <span className="min-w-0 font-semibold wrap-break-word text-neutral-100">
                        {playlist.title}
                        <span className="mt-1 block text-sm font-normal text-neutral-400">{copy.playlistCount(playlist.videoCount)}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : <p className="text-neutral-300">{copy.playlistsUnavailable}</p>}
          </section>
        ) : null}
      </div>
    </>
  );
}