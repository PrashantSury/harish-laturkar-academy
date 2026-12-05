import "server-only";

import { classifyLecture, type Lecture, type LecturePlaylist } from "@/data/lectures";

const CHANNEL_ID = "UCPYJxHjRq0Y4LKk2juZKjkw";
const API_BASE = "https://www.googleapis.com/youtube/v3/";
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID = /^[A-Za-z0-9_-]+$/;

type Channel = { contentDetails?: { relatedPlaylists?: { uploads?: string } } };
type Upload = { contentDetails?: { videoId?: string } };
type Snippet = { title: string; description: string; publishedAt: string; channelId: string };
type Video = {
  id: string;
  snippet: Snippet;
  status: { privacyStatus: string; embeddable: boolean };
};
type Playlist = { id: string; snippet: { title: string; description?: string; thumbnails?: { medium?: { url: string }; default?: { url: string } } }; contentDetails: { itemCount: number } };
type ApiPage<T> = { items?: T[]; nextPageToken?: string };

export function hasYouTubeKey(): boolean {
  return Boolean(process.env.YOUTUBE_API_KEY?.trim());
}

export async function request<T>(resource: string, params: Record<string, string>): Promise<ApiPage<T>> {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key) throw new Error("YOUTUBE_API_KEY is missing");

  const url = new URL(resource, API_BASE);
  url.search = new URLSearchParams(params).toString();

  try {
    const response = await fetch(url, {
      headers: { "X-Goog-Api-Key": key },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json() as ApiPage<T>;
  } catch (error) {
    // Keep request headers and upstream response details out of logs.
    const status = error instanceof Error && /^HTTP \d{3}$/.test(error.message) ? ` (${error.message})` : "";
    throw new Error(`YouTube ${resource} request failed${status}`);
  }
}

function toLecture(video: Video): Lecture | null {
  const { id, snippet, status } = video;
  if (!VIDEO_ID.test(id) || snippet.channelId !== CHANNEL_ID || status.privacyStatus !== "public" || !status.embeddable) {
    return null;
  }
  const { title, description, publishedAt } = snippet;
  return { id, title, description, publishedAt, ...classifyLecture(title, description) };
}

async function getVideos(ids: string[]): Promise<Lecture[]> {
  if (!ids.length) return [];
  const { items = [] } = await request<Video>("videos", {
    part: "snippet,status",
    id: ids.join(","),
    fields: "items(id,snippet(title,description,publishedAt,channelId),status(privacyStatus,embeddable))",
  });
  return items.map(toLecture).filter((video): video is Lecture => video !== null);
}

export function isVideoId(id: string): boolean {
  return VIDEO_ID.test(id);
}

export async function getLecture(id: string): Promise<Lecture | null> {
  if (!isVideoId(id)) return null;
  const [lecture] = await getVideos([id]);
  return lecture ?? null;
}

export async function getLatestLectures(): Promise<Lecture[]> {
  const { items: [channel] = [] } = await request<Channel>("channels", {
    part: "contentDetails",
    id: CHANNEL_ID,
    fields: "items(contentDetails(relatedPlaylists(uploads)))",
  });
  const uploads = channel?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) throw new Error("YouTube uploads playlist is unavailable");

  const { items = [] } = await request<Upload>("playlistItems", {
    part: "contentDetails",
    playlistId: uploads,
    maxResults: "50",
    fields: "items(contentDetails(videoId))",
  });
  const ids = [...new Set(items.flatMap(({ contentDetails }) => {
    const id = contentDetails?.videoId;
    return id && VIDEO_ID.test(id) ? [id] : [];
  }))];
  return (await getVideos(ids)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getLecturePlaylists(): Promise<LecturePlaylist[]> {
  const playlists: LecturePlaylist[] = [];
  let pageToken: string | undefined;
  do {
    const page: ApiPage<Playlist> = await request<Playlist>("playlists", {
      part: "snippet,contentDetails",
      channelId: CHANNEL_ID,
      maxResults: "50",
      fields: "nextPageToken,items(id,snippet(title,description,thumbnails),contentDetails(itemCount))",
      ...(pageToken ? { pageToken } : {}),
    });
    for (const { id, snippet, contentDetails } of page.items ?? []) {
      if (PLAYLIST_ID.test(id)) playlists.push({ id, title: snippet.title, videoCount: contentDetails.itemCount, description: snippet.description, thumbnail: snippet.thumbnails?.medium?.url ?? snippet.thumbnails?.default?.url });
    }
    pageToken = page.nextPageToken;
  } while (pageToken);
  return playlists;
}
