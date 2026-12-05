import "server-only";

import { isQuizContent } from "@/data/academy-resources";
import type { Paper, PaperSummary } from "@/data/pyq";
import { createPublicClient } from "./supabase/server";

export const paperColumns = "id,exam_class,exam_year,paper_number,title_mr,title_en,duration_minutes,total_marks,question_pdf_url,answer_key_pdf_url,has_questions";

export async function getPapers(): Promise<PaperSummary[] | null> {
  const client = createPublicClient();
  if (!client) return null;
  const { data, error } = await client.from("pyq_papers").select(paperColumns)
    .order("exam_year", { ascending: false }).order("exam_class").order("paper_number");
  return error ? null : data;
}

export async function getPaper(id: string): Promise<Paper | null> {
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) return null;
  const client = createPublicClient();
  if (!client) return null;
  const { data, error } = await client.from("pyq_papers").select(`${paperColumns},questions_json`).eq("id", id).maybeSingle();
  if (error || !data || !isQuizContent({ duration_minutes: data.duration_minutes, questions: data.questions_json }, 90)) return null;
  return data;
}
