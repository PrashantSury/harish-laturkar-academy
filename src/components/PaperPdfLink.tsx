"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { paperCopy, type PaperSummary, type PdfKind } from "@/data/pyq";

export default function PaperPdfLink({ paper, kind }: { paper: PaperSummary; kind: PdfKind }) {
  const { lang } = useLanguage();
  const file = kind === "question" ? paper.question_pdf_url : paper.answer_key_pdf_url;
  const href = file && /^https?:\/\//i.test(file) ? file : null;
  const label = paperCopy[lang][kind];
  return href
    ? <a className="button button-outline" href={href} download>{label}</a>
    : paper.has_questions
      ? <Link className="button button-outline" href={`/pyq/${paper.id}/pdf?kind=${kind}&print=1`}>{label}</Link>
      : null;
}
