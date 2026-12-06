import type { Metadata } from "next";
import { pageMetadata, publicPages } from "@/lib/seo";
import { PracticeCatalog } from "@/components/ResourceCatalog";
import PyqCatalog from "@/components/PyqCatalog";
import { isExamCategory, isQuizContent, type Quiz } from "@/data/academy-resources";
import { paperClasses } from "@/data/playlist";
import { getPapers } from "@/lib/pyq";
import { createPublicClient } from "@/lib/supabase/server";

export const metadata: Metadata = pageMetadata("/online-test", publicPages["/online-test"]);

async function getQuizzes(): Promise<Quiz[] | null> {
  const client = createPublicClient();
  if (!client) return null;

  const { data, error } = await client.from("quizzes").select("id,title,exam_category,questions_json").order("title").order("id");
  if (error) {
    console.error("Practice tests unavailable:", error.code);
    return null;
  }
  return data.filter((row) => isExamCategory(row.exam_category) && isQuizContent(row.questions_json));
}

export default async function OnlineTestPage({ searchParams }: { searchParams?: Promise<{ class?: string | string[] }> } = {}) {
  const [params, quizzes, papers] = await Promise.all([searchParams, getQuizzes(), getPapers()]);
  const initialClass = paperClasses.find((key) => key === params?.class) ?? "";
  return (
    <PracticeCatalog quizzes={quizzes}>
      <PyqCatalog key={initialClass} papers={papers} initialClass={initialClass} />
    </PracticeCatalog>
  );
}
