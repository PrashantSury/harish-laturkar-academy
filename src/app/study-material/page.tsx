import type { Metadata } from "next";
import { pageMetadata, publicPages } from "@/lib/seo";
import { StudyVault } from "@/components/ResourceCatalog";
import { isExamCategory, type StudyMaterial } from "@/data/academy-resources";
import { createPublicClient } from "@/lib/supabase/server";

export const metadata: Metadata = pageMetadata("/study-material", publicPages["/study-material"]);

export default async function StudyMaterialPage() {
  const client = createPublicClient();
  if (!client) return <StudyVault materials={null} />;

  const { data, error } = await client.from("study_materials")
    .select("id,title,exam_category,subject,file_url,created_at")
    .order("created_at", { ascending: false }).order("id");

  if (error) {
    console.error("Study materials unavailable:", error.code);
    return <StudyVault materials={null} />;
  }
  const materials: StudyMaterial[] = data.filter((row) => isExamCategory(row.exam_category) && /^https?:\/\//i.test(row.file_url));
  return <StudyVault materials={materials} />;
}