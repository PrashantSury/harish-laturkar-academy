import type { Metadata } from "next";
import LectureLibrary from "@/components/LectureLibrary";
import { lectureCopy } from "@/data/lecture-copy";
import { getLatestLectures, getLecturePlaylists, hasYouTubeKey } from "@/lib/youtube";

export const metadata: Metadata = {
  title: `${lectureCopy.en.title} | Harish Laturkar Academy`,
  description: lectureCopy.en.intro,
};

export const revalidate = 3600;

export default async function LecturesPage() {
  if (!hasYouTubeKey()) return <LectureLibrary lectures={null} playlists={null} />;

  const [lectures, playlists] = await Promise.allSettled([getLatestLectures(), getLecturePlaylists()]);
  if (lectures.status === "rejected") console.error("Lecture catalog unavailable:", lectures.reason);
  if (playlists.status === "rejected") console.error("Lecture playlists unavailable:", playlists.reason);

  return (
    <LectureLibrary
      lectures={lectures.status === "fulfilled" ? lectures.value : null}
      playlists={playlists.status === "fulfilled" ? playlists.value : null}
    />
  );
}