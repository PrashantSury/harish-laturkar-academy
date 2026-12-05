import type { Language } from "@/data/content";
import type { Paper, PdfKind } from "@/data/pyq";

export function paperPdfName(paper: Pick<Paper, "exam_class" | "exam_year" | "paper_number">, kind: PdfKind): string {
  const type = kind === "question" ? "Question_Paper" : "Answer_Key";
  return `Harish_Laturkar_Academy_${paper.exam_class}_${paper.exam_year}_Paper_${paper.paper_number.startsWith("Paper 1") ? 1 : 2}_${type}.pdf`;
}

export async function printPaper(paper: Paper, kind: PdfKind, lang: Language) {
  document.title = paperPdfName(paper, kind).replace(/\.pdf$/, "");
  document.querySelector(".pyq-print")?.setAttribute("lang", lang);
  await document.fonts.ready;
  window.print();
}
