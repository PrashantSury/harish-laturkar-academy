import type { ExamCategory } from "./academy-resources";

export const studentStandards = [4, 5, 7, 8] as const;
export type StudentStandard = (typeof studentStandards)[number];

export const districtSuggestions = [
  ["Latur", "लातूर"], ["Pune", "पुणे"], ["Ahmednagar / Ahilyanagar", "अहमदनगर / अहिल्यानगर"],
  ["Beed", "बीड"], ["Dharashiv", "धाराशिव"], ["Nanded", "नांदेड"],
  ["Nashik", "नाशिक"], ["Solapur", "सोलापूर"], ["Mumbai", "मुंबई"], ["Nagpur", "नागपूर"],
] as const;

export type PublicBatch = {
  id: string;
  batch_name: string;
  target_exam: ExamCategory;
  timing: string;
  fee: number;
  syllabus_mr: string;
  syllabus_en: string;
};

export type EnrollmentResult =
  | { status: "idle" | "invalid" | "unavailable" | "closed" }
  | { status: "saved"; whatsappUrl: string };

export function normalizeParentWhatsApp(value: string): string | null {
  const digits = value.replace(/[०-९]/gu, (digit) => String("०१२३४५६७८९".indexOf(digit)))
    .replace(/[\s()-]/gu, "");
  const match = /^(?:(?:\+?91|0))?([6-9]\d{9})$/u.exec(digits);
  return match ? `+91${match[1]}` : null;
}

export function getStudentStandard(value: string): StudentStandard | undefined {
  return studentStandards.find((standard) => String(standard) === value);
}