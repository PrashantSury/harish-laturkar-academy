export type Exam = "nmms" | "seventh" | "fourth";
export type Subject = "math" | "mat" | "science";

export type Lecture = {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  exams: Exam[];
  subjects: Subject[];
};

export type LecturePlaylist = {
  id: string;
  title: string;
  videoCount: number;
};

const numbers = "०१२३४५६७८९";

export function normalizeLectureText(text: string): string {
  return text.normalize("NFC").toLowerCase().replace(/[०-९]/gu, (digit) => String(numbers.indexOf(digit)));
}

const exams: Record<Exam, RegExp> = {
  nmms: /\bn\s*\.?\s*m\s*\.?\s*m\s*\.?\s*s\b|एन\.?\s*एम\.?\s*एम\.?\s*एस|national means(?:\s*-\s*|\s+)cum(?:\s*-\s*|\s+)merit/u,
  seventh: /\b7th\b|\b(?:class|std|standard|grade)\.?\s*7\b|\b7\s*(?:वी|व्या)|(?:इयत्ता|इ\.)\s*7(?!\d)|सातवी|सातव्या/u,
  fourth: /\b4th\b|\b(?:class|std|standard|grade)\.?\s*4\b|\b4\s*(?:थी|थ्या)|(?:इयत्ता|इ\.)\s*4(?!\d)|चौथी|चौथ्या/u,
};

const subjects: Record<Subject, RegExp> = {
  math: /\bmath(?:s|ematics)?\b|गणित|अंकगणित/u,
  mat: /\bmat\b|\bmental ability\b|\breasoning\b|बुद्धिमत्ता|बुध्दिमत्ता|बौद्धिक|तर्कशक्ती/u,
  science: /\bscience\b|विज्ञान/u,
};

function classify<T extends string>(patterns: Record<T, RegExp>, title: string, description: string): T[] {
  const categories = Object.keys(patterns) as T[];
  const titleMatches = categories.filter((category) => patterns[category].test(title));
  return titleMatches.length ? titleMatches : categories.filter((category) => patterns[category].test(description));
}

export function classifyLecture(title: string, description: string) {
  const heading = normalizeLectureText(title);
  const details = normalizeLectureText(description);
  return { exams: classify(exams, heading, details), subjects: classify(subjects, heading, details) };
}