import { notFound } from "next/navigation";
import PaperSolve from "@/components/PaperSolve";
import { getPaper } from "@/lib/pyq";

export default async function SolvePage({ params }: { params: Promise<{ paperId: string }> }) {
  const paper = await getPaper((await params).paperId);
  if (!paper) notFound();
  return <PaperSolve paper={paper} />;
}
