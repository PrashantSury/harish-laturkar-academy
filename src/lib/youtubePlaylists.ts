import "server-only";

import { cache } from "react";
import { seedPlaylists, type Episode, type Playlist } from "@/data/playlist";
import { getLecturePlaylists, hasYouTubeKey, isVideoId, request } from "./youtube";

export { classifyPlaylist } from "@/data/playlist";

export const getPlaylists = cache(async (): Promise<Playlist[]> => {
  if (hasYouTubeKey()) {
    try { return await getLecturePlaylists(); } catch { /* Use the local catalog when YouTube is unavailable. */ }
  }
  return seedPlaylists;
});

export async function getPlaylistEpisodes(playlistId: string): Promise<Episode[] | null> {
  if (!hasYouTubeKey()) return null;
  type Item = { id: string; snippet: { title: string; resourceId?: { videoId?: string } }; status?: { privacyStatus?: string } };
  const episodes: Episode[] = [];
  let pageToken: string | undefined;
  try {
    do {
      const page: { items?: Item[]; nextPageToken?: string } = await request<Item>("playlistItems", {
        part: "snippet,status", playlistId, maxResults: "50",
        fields: "nextPageToken,items(id,snippet(title,resourceId(videoId)),status(privacyStatus))",
        ...(pageToken ? { pageToken } : {}),
      });
      for (const item of page.items ?? []) {
        const videoId = item.snippet.resourceId?.videoId;
        if (videoId && isVideoId(videoId) && item.status?.privacyStatus !== "private") {
          episodes.push({ id: item.id, videoId, title: item.snippet.title });
        }
      }
      pageToken = page.nextPageToken;
    } while (pageToken);
    return episodes;
  } catch {
    return null;
  }
}
