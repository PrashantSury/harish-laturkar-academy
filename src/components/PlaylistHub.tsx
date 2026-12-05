"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ListVideo } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { classLabels, classifyPlaylist, playlistClasses, playlistSubjects, subjectLabels, type Playlist } from "@/data/playlist";

export default function PlaylistHub({ playlists, initialClass = "" }: { playlists: Playlist[]; initialClass?: string }) {
  const { lang } = useLanguage();
  const mr = lang === "mr";
  const [category, setCategory] = useState(initialClass);
  const [subject, setSubject] = useState("");
  const filtered = playlists.map((item) => ({ ...item, ...classifyPlaylist(item.title, item.description ?? "") }))
    .filter((item) => (!category || item.examClass === category) && (!subject || item.subject === subject));

  return (
    <section id="playlists" className="space-y-4">
      <h2 className="text-2xl font-semibold">{mr ? "इयत्ता व विषयनिहाय प्लेलिस्ट" : "Playlists by Class and Subject"}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>{mr ? "इयत्ता / परीक्षा" : "Class / Exam"}
          <select className="mt-1 block min-h-11 w-full rounded-lg border border-line bg-panel px-3" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">{mr ? "सर्व इयत्ता" : "All Classes"}</option>
            {playlistClasses.map((key) => <option key={key} value={key}>{classLabels[lang][key]}</option>)}
          </select>
        </label>
        <label>{mr ? "विषय" : "Subject"}
          <select className="mt-1 block min-h-11 w-full rounded-lg border border-line bg-panel px-3" value={subject} onChange={(event) => setSubject(event.target.value)}>
            <option value="">{subjectLabels[lang]["all-subjects"]}</option>
            {playlistSubjects.filter((key) => key !== "all-subjects").map((key) => <option key={key} value={key}>{subjectLabels[lang][key]}</option>)}
          </select>
        </label>
      </div>
      {!filtered.length && <p role="status">{mr ? "या निवडीसाठी प्लेलिस्ट नाहीत." : "No playlists match these filters."}</p>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <li key={item.id} className="flex flex-col overflow-hidden rounded-xl border border-line bg-card">
            <div className="relative grid aspect-video place-items-center bg-surface text-highlight">
              {item.thumbnail ? <Image src={item.thumbnail} unoptimized fill alt="" className="object-cover" /> : <ListVideo size={44} aria-hidden="true" />}
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
              <p className="text-sm text-muted">{classLabels[lang][item.examClass]} · {subjectLabels[lang][item.subject]}</p>
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-sm text-muted">{item.language === "mr" ? "मराठी" : "English"} · {item.videoCount === null ? (mr ? "व्हिडिओ संख्या उपलब्ध नाही" : "Video count unavailable") : `${item.videoCount} ${mr ? "व्हिडिओ" : "videos"}`}</p>
              <Link href={`/lectures/playlist/${item.id}`} aria-label={`${mr ? "प्लेलिस्ट सुरू करा" : "Start Playlist"} · ${item.title}`} className="button button-primary mt-auto self-start">
                {mr ? "प्लेलिस्ट सुरू करा" : "Start Playlist"}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
