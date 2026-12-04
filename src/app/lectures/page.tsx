import type { Metadata } from "next";
import { pageMetadata, publicPages } from "@/lib/seo";
import { Suspense } from "react";
import LectureLibrary, { LectureLibraryWithFilters } from "@/components/LectureLibrary";
import { getLatestLectures, getLecturePlaylists, hasYouTubeKey } from "@/lib/youtube";

export const metadata: Metadata = pageMetadata("/lectures", publicPages["/lectures"]);

export const revalidate = 3600;

export default async function LecturesPage() {
  if (!hasYouTubeKey()) return <LectureLibrary lectures={null} playlists={null} />;

  const [lectures, playlists] = await Promise.allSettled([getLatestLectures(), getLecturePlaylists()]);
  if (lectures.status === "rejected") console.error("Lecture catalog unavailable:", lectures.reason);
  if (playlists.status === "rejected") console.error("Lecture playlists unavailable:", playlists.reason);

  const catalog = {
    lectures: lectures.status === "fulfilled" ? lectures.value : null,
    playlists: playlists.status === "fulfilled" ? playlists.value : null,
  };
  return (
    <Suspense fallback={<LectureLibrary {...catalog} />}>
      <LectureLibraryWithFilters {...catalog} />
    </Suspense>
  );
}
