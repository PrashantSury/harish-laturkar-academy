import type { Metadata } from "next";
import { cache } from "react";
import { pageMetadata, publicPages } from "@/lib/seo";
import { notFound } from "next/navigation";
import LectureWatch from "@/components/LectureWatch";
import { getLecture, hasYouTubeKey, isVideoId } from "@/lib/youtube";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ videoId: string }[]> {
  return [];
}

function findPdf(description: string): string | undefined {
  for (const match of description.matchAll(/https:\/\/[^\s<>"']+/gu)) {
    try {
      const url = new URL(match[0].replace(/[),.\]।]+$/u, ""));
      if (!url.username && !url.password && /\.pdf$/iu.test(url.pathname)) return url.href;
    } catch {
      continue;
    }
  }
}

function getDoubtGroupUrl(): string | undefined {
  const invite = process.env.WHATSAPP_DOUBT_GROUP_URL?.trim();
  if (!invite) return undefined;

  try {
    const url = new URL(invite);
    if (url.origin === "https://chat.whatsapp.com" && !url.username && !url.password && /^\/[A-Za-z0-9]+\/?$/u.test(url.pathname)) {
      return url.origin + url.pathname;
    }
  } catch {
    return undefined;
  }
}

const loadLecture = cache(async (videoId: string) => {
  if (!isVideoId(videoId)) return null;
  if (!hasYouTubeKey()) return undefined;
  try {
    return await getLecture(videoId);
  } catch (error) {
    console.error("Lecture unavailable:", error);
    return undefined;
  }
});

type WatchPageProps = { params: Promise<{ videoId: string }> };

export async function generateMetadata({ params }: WatchPageProps): Promise<Metadata> {
  const { videoId } = await params;
  const lecture = await loadLecture(videoId);
  if (!lecture) return {
    title: publicPages["/lectures"].title,
    robots: { index: false, follow: false },
  };

  return pageMetadata(`/lectures/${videoId}`, {
    title: lecture.title,
    description: Array.from(lecture.description.replace(/\s+/gu, " ").trim()).slice(0, 155).join("") || publicPages["/lectures"].description,
    image: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  });
}

export default async function WatchPage({ params }: WatchPageProps) {
  const { videoId } = await params;
  const lecture = await loadLecture(videoId);
  if (lecture === null) notFound();
  if (!lecture) return <LectureWatch />;

  return <LectureWatch lecture={lecture} notesUrl={findPdf(lecture.description)} groupUrl={getDoubtGroupUrl()} />;
}
