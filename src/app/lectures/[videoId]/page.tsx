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

export default async function WatchPage({ params }: { params: Promise<{ videoId: string }> }) {
  const { videoId } = await params;
  if (!isVideoId(videoId)) notFound();
  if (!hasYouTubeKey()) return <LectureWatch />;

  let lecture;
  try {
    lecture = await getLecture(videoId);
  } catch (error) {
    console.error("Lecture unavailable:", error);
    return <LectureWatch />;
  }
  if (!lecture) notFound();

  return <LectureWatch lecture={lecture} notesUrl={findPdf(lecture.description)} groupUrl={getDoubtGroupUrl()} />;
}