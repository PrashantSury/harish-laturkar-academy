import { notFound } from "next/navigation";
import PlaylistPlayer from "@/components/PlaylistPlayer";
import { getPlaylistEpisodes, getPlaylists } from "@/lib/youtubePlaylists";

export const revalidate = 3600;

export default async function PlaylistPage({ params }: { params: Promise<{ playlistId: string }> }) {
  const { playlistId } = await params;
  const playlist = (await getPlaylists()).find(({ id }) => id === playlistId);
  if (!playlist) notFound();
  return <PlaylistPlayer key={playlistId} playlist={playlist} episodes={await getPlaylistEpisodes(playlistId)} />;
}
