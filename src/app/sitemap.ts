import type { MetadataRoute } from "next";
import { allowIndexing, getSiteOrigin, publicPages } from "@/lib/seo";
import { getLatestLectures, hasYouTubeKey } from "@/lib/youtube";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  if (!origin || !allowIndexing()) return [];

  const pages = Object.keys(publicPages).map((path) => ({ url: new URL(path, origin).href }));
  if (!hasYouTubeKey()) return pages;

  try {
    const lectures = await getLatestLectures();
    return [...pages, ...lectures.map(({ id }) => ({ url: new URL(`/lectures/${id}`, origin).href }))];
  } catch {
    return pages;
  }
}