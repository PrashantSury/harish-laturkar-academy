import type { Metadata } from "next";
import { pageMetadata, publicPages } from "@/lib/seo";
import { PracticeCatalog } from "@/components/ResourceCatalog";
import { isExamCategory, isQuizContent, type Quiz } from "@/data/academy-resources";
import { createPublicClient } from "@/lib/supabase/server";

export const metadata: Metadata = pageMetadata("/online-test", publicPages["/online-test"]);

export default async function OnlineTestPage() {
  const client = createPublicClient();
  if (!client) return <PracticeCatalog quizzes={null} />;

  const { data, error } = await client.from("quizzes").select("id,title,exam_category,questions_json").order("title").order("id");
  if (error) {
    console.error("Practice tests unavailable:", error.code);
    return <PracticeCatalog quizzes={null} />;
  }
  const quizzes: Quiz[] = data.filter((row) => isExamCategory(row.exam_category) && isQuizContent(row.questions_json));
  return <PracticeCatalog quizzes={quizzes} />;
}