import type { Question } from "./academy-resources";
import { paperClasses } from "./playlist";

export type PaperClass = typeof paperClasses[number];
export type Paper = {
  id: string;
  exam_class: PaperClass;
  exam_year: number;
  paper_number: "Paper 1 (MAT / Marathi-Math)" | "Paper 2 (SAT / English-MAT)";
  title_mr: string;
  title_en: string;
  duration_minutes: number;
  total_marks: number;
  question_pdf_url: string | null;
  answer_key_pdf_url: string | null;
  has_questions: boolean;
  questions_json: Question[];
};
export type PaperSummary = Omit<Paper, "questions_json">;
export type PdfKind = "question" | "answer";

export const paperCopy = {
  mr: {
    heading: "मागील प्रश्नपत्रिका", sample: "ऑनलाइन प्रश्न आणि तयार होणारे PDF हे अकॅडमीचे सराव नमुने आहेत. अधिकृत PDF अपलोड केले असल्यास ते स्वतंत्रपणे डाउनलोड करता येतील.",
    empty: "या निवडीसाठी प्रश्नपत्रिका उपलब्ध नाहीत.", unavailable: "प्रश्नपत्रिका सध्या उपलब्ध नाहीत.",
    exam: "इयत्ता / परीक्षा", year: "वर्ष", all: "सर्व", duration: "मिनिटे", marks: "मूळ पेपरचे गुण",
    solve: "सराव सोडवा", question: "प्रश्नपत्रिका PDF", answer: "उत्तरतालिका PDF",
    print: "छापा / PDF जतन करा", back: "सर्व प्रश्नपत्रिका", attempt: "सराव सुरू करा",
    sampleInstructions: "प्रत्येक प्रश्नासाठी एक पर्याय निवडा.",
  },
  en: {
    heading: "Previous Year Papers", sample: "Online questions and generated PDFs are academy practice samples. Uploaded official PDFs can be downloaded separately when available.",
    empty: "No papers match these filters.", unavailable: "Papers are currently unavailable.",
    exam: "Class / Exam", year: "Year", all: "All", duration: "minutes", marks: "official paper marks",
    solve: "Solve Online", question: "Question Paper PDF", answer: "Answer Key PDF",
    print: "Print / Save as PDF", back: "All papers", attempt: "Start practice",
    sampleInstructions: "Choose one answer for each question.",
  },
};
