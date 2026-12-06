import { permanentRedirect } from "next/navigation";
import { paperClasses } from "@/data/playlist";

export default async function PyqPage({ searchParams }: { searchParams: Promise<{ class?: string | string[] }> }) {
  const { class: category } = await searchParams;
  const selectedClass = paperClasses.find((key) => key === category);
  permanentRedirect(`/online-test${selectedClass ? `?class=${selectedClass}` : ""}#previous-year-papers`);
}
