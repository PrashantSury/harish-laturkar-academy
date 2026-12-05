import { notFound } from "next/navigation";
import PaperPrint from "@/components/PaperPrint";
import { getPaper } from "@/lib/pyq";

export default async function PdfPage({ params, searchParams }: { params: Promise<{ paperId: string }>; searchParams: Promise<{ kind?: string; print?: string }> }) {
  const [{ paperId }, { kind, print }] = await Promise.all([params, searchParams]);
  const paper = await getPaper(paperId);
  if (!paper || (kind !== "question" && kind !== "answer")) notFound();
  return <PaperPrint paper={paper} kind={kind} autoPrint={print === "1"} />;
}
