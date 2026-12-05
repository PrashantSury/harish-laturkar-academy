"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import type { Episode, Playlist } from "@/data/playlist";

export default function PlaylistPlayer({ playlist, episodes }: { playlist: Playlist; episodes: Episode[] | null }) {
  const { lang } = useLanguage();
  const mr = lang === "mr";
  const [current, setCurrent] = useState<Episode | null>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const src = current ? `https://www.youtube-nocookie.com/embed/${current.videoId}?rel=0`
    : `https://www.youtube-nocookie.com/embed/videoseries?list=${playlist.id}&rel=0`;

  return (
    <div className="shell py-10">
      <Link href="/lectures#playlists" className="text-highlight underline">{mr ? "सर्व प्लेलिस्ट" : "All playlists"}</Link>
      <h1 className="my-5 text-3xl font-semibold wrap-break-word">{playlist.title}</h1>
      <div className="grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
        <iframe src={src} title={current?.title ?? playlist.title} className="aspect-video min-h-[200px] w-full rounded-xl bg-black" allowFullScreen allow="encrypted-media; picture-in-picture" />
        <section className="rounded-xl border border-line bg-card p-4">
          <h2 className="mb-3 font-semibold">{mr ? "व्याख्यानांची यादी" : "Episode checklist"}</h2>
          <ol className="max-h-96 space-y-2 overflow-y-auto">
            {episodes?.map((episode, index) => (
              <li key={episode.id} className="flex items-center gap-3 rounded-lg border border-line px-3">
                <input type="checkbox" checked={Boolean(checked[episode.id])} aria-label={`${mr ? "पूर्ण केले" : "Watched"} · ${episode.title}`} onChange={(event) => setChecked({ ...checked, [episode.id]: event.target.checked })} />
                <button type="button" aria-pressed={current?.id === episode.id} onClick={() => setCurrent(episode)} className="min-h-11 flex-1 text-start text-sm hover:underline aria-pressed:text-highlight">{index + 1}. {episode.title}</button>
              </li>
            ))}
          </ol>
          {!episodes?.length && <p className="text-sm text-muted">{mr ? "व्याख्याने निवडण्यासाठी प्लेअरमधील प्लेलिस्ट वापरा." : "Use the playlist menu in the player to choose an episode."}</p>}
        </section>
      </div>
    </div>
  );
}
