export const examCategories = ["class-4", "class-5", "class-7", "class-8", "nmms"] as const;
export type ExamCategory = (typeof examCategories)[number];

export const examLabels = {
  mr: { "class-4": "इयत्ता ४ थी", "class-5": "इयत्ता ५ वी", "class-7": "इयत्ता ७ वी", "class-8": "इयत्ता ८ वी", nmms: "NMMS" },
  en: { "class-4": "Class 4", "class-5": "Class 5", "class-7": "Class 7", "class-8": "Class 8", nmms: "NMMS" },
} satisfies Record<"mr" | "en", Record<ExamCategory, string>>;

export function isExamCategory(value: unknown): value is ExamCategory {
  return examCategories.some((category) => value === category);
}

export type StudyMaterial = {
  id: string;
  title: string;
  exam_category: ExamCategory;
  subject: string;
  file_url: string;
  created_at: string;
};

export type LiveBatch = {
  id: string;
  batch_name: string;
  target_exam: ExamCategory;
  timing: string;
  zoom_info: string;
  syllabus_mr: string;
  syllabus_en: string;
  fee: number;
  is_active: boolean;
};

export type BilingualText = { mr: string; en: string };
export type Question = {
  prompt: BilingualText;
  options: BilingualText[];
  correct_index: number;
  explanation: BilingualText;
};
export type QuizContent = { duration_minutes: number; questions: Question[] };
export type Quiz = { id: string; title: string; exam_category: ExamCategory; questions_json: QuizContent };

export const MAX_QUESTIONS = 50;
export const MAX_DURATION_MINUTES = 120;
export const PDF_LIMIT_BYTES = 4 * 1024 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isBilingualText(value: unknown, limit: number): value is BilingualText {
  return isRecord(value) && [value.mr, value.en].every(
    (text) => typeof text === "string" && text.trim().length > 0 && text.length <= limit,
  );
}

function isQuestion(value: unknown): value is Question {
  return isRecord(value)
    && isBilingualText(value.prompt, 1000)
    && Array.isArray(value.options)
    && value.options.length === 4
    && value.options.every((option) => isBilingualText(option, 400))
    && typeof value.correct_index === "number"
    && Number.isInteger(value.correct_index)
    && value.correct_index >= 0 && value.correct_index < 4
    && isBilingualText(value.explanation, 1500);
}

export function isQuizContent(value: unknown, maxQuestions = MAX_QUESTIONS): value is QuizContent {
  return isRecord(value)
    && typeof value.duration_minutes === "number"
    && Number.isInteger(value.duration_minutes)
    && value.duration_minutes > 0 && value.duration_minutes <= MAX_DURATION_MINUTES
    && Array.isArray(value.questions)
    && value.questions.length > 0 && value.questions.length <= maxQuestions
    && value.questions.every(isQuestion);
}

export function calculateScore(questions: Question[], answers: Record<number, number>): number {
  return questions.reduce((score, question, index) => score + Number(answers[index] === question.correct_index), 0);
}

export function secondsRemaining(deadline: number, now: number): number {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}