import type { Metadata } from "next";
import SyllabusHub from "@/components/SyllabusHub";
import { selectSyllabus } from "@/data/syllabus";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/syllabus", publicPages["/syllabus"]);

export default async function SyllabusPage({ searchParams }: PageProps<"/syllabus">) {
  const { exam } = await searchParams;
  return <SyllabusHub selected={selectSyllabus(exam)} />;
}
