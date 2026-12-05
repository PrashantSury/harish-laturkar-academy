import PyqCatalog from "@/components/PyqCatalog";
import { paperClasses } from "@/data/playlist";
import { getPapers } from "@/lib/pyq";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata("/pyq", publicPages["/pyq"]);

export default async function PyqPage({ searchParams }: { searchParams: Promise<{ class?: string | string[] }> }) {
  const [{ class: category }, papers] = await Promise.all([searchParams, getPapers()]);
  const initialClass = paperClasses.find((key) => key === category) ?? "";
  return <PyqCatalog key={initialClass} papers={papers} initialClass={initialClass} />;
}
