"use client";

import Link from "next/link";
import { ArrowLeft, Download, MessageCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getWhatsAppUrl } from "@/data/content";
import { lectureCopy } from "@/data/lecture-copy";
import type { Lecture } from "@/data/lectures";

export default function LectureWatch({
  lecture, notesUrl, groupUrl,
}: {
  lecture?: Lecture;
  notesUrl?: string;
  groupUrl?: string;
}) {
  const { lang } = useLanguage();
  const copy = lectureCopy[lang];

  return (
    <div className="shell py-8 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <Link href="/lectures" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-orange-100 hover:underline">
          <ArrowLeft size={17} aria-hidden="true" />{copy.back}
        </Link>
        {lecture ? (
          <>
            <h1 className="mt-3 mb-6 text-3xl font-semibold wrap-break-word text-neutral-50 sm:text-4xl">{lecture.title}</h1>
            <div className="overflow-hidden rounded-xl border border-orange-50/15 bg-black">
              <iframe
                title={lecture.title}
                src={`https://www.youtube-nocookie.com/embed/${lecture.id}?rel=0&playsinline=1`}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="block aspect-video min-h-[200px] w-full"
              />
            </div>
            <section aria-labelledby="lecture-resources" className="mt-5 rounded-xl border border-orange-50/15 bg-white/5 p-5 sm:p-7">
              <h2 id="lecture-resources" className="text-2xl font-medium">{copy.resources}</h2>
              <p className="mt-2 text-neutral-300">{copy.resourceCopy}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={notesUrl ?? getWhatsAppUrl(copy.askNotes(lecture.title))} className="button button-primary">
                  <Download size={17} aria-hidden="true" />{notesUrl ? copy.notes : copy.notesRequest}
                </a>
                <a href={groupUrl ?? getWhatsAppUrl(copy.askGroup(lecture.title))} className="button button-outline">
                  <MessageCircle size={17} aria-hidden="true" />{groupUrl ? copy.group : copy.groupRequest}
                </a>
              </div>
            </section>
            {lecture.description && (
              <section aria-labelledby="lecture-description" className="mt-8">
                <h2 id="lecture-description" className="mb-3 text-2xl font-medium">{copy.about}</h2>
                <p className="leading-relaxed wrap-break-word whitespace-pre-wrap text-neutral-300">{lecture.description}</p>
              </section>
            )}
          </>
        ) : (
          <p role="status" className="mt-4 rounded-xl border border-orange-50/15 p-5">{copy.unavailable}</p>
        )}
      </div>
    </div>
  );
}