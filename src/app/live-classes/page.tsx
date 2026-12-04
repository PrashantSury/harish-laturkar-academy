import type { Metadata } from "next";
import LiveClasses from "@/components/LiveClasses";
import { pageMetadata, publicPages } from "@/lib/seo";
import { getActiveLiveBatches } from "@/lib/supabase/live-classes";

export async function generateMetadata(): Promise<Metadata> {
  const batches = await getActiveLiveBatches();
  const content = publicPages["/live-classes"];
  const description = batches?.length
    ? `${content.description} ${batches.length} active ${batches.length === 1 ? "batch" : "batches"}.`
    : content.description;
  return pageMetadata("/live-classes", { ...content, description });
}

export default async function LiveClassesPage() {
  return <LiveClasses batches={await getActiveLiveBatches()} />;
}