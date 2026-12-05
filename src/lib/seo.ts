import "server-only";

import type { Metadata } from "next";

const academy = "Harish Laturkar Academy";

const keywords = [
  "NMMS Maharashtra", "MSCE Scholarship", "Maharashtra scholarship exam", "Harish Shinde Laturkar",
  "एनएमएमएस महाराष्ट्र", "महाराष्ट्र शिष्यवृत्ती परीक्षा", "हरीश शिंदे लातूरकर",
];

export const publicPages = {
  "/": {
    title: "Harish Laturkar Academy | NMMS Maharashtra & MSCE Scholarship",
    description: "Prepare for NMMS Maharashtra and MSCE Scholarship exams with Harish Shinde Laturkar. मराठीतून शिष्यवृत्ती व्याख्याने, प्रश्नपत्रिका, सराव परीक्षा आणि Zoom वर्ग.",
  },
  "/lectures": {
    title: "NMMS & MSCE Scholarship Video Lectures",
    description: "Search Marathi video lectures by Harish Shinde Laturkar for NMMS Maharashtra and MSCE Scholarship. गणित, बुद्धिमत्ता आणि विज्ञानाची व्याख्याने.",
  },
  "/study-material": {
    title: "NMMS Maharashtra & MSCE Scholarship PDF Study Material",
    description: "Find NMMS Maharashtra and MSCE Scholarship question papers, answer keys, and study notes. शिष्यवृत्ती प्रश्नपत्रिका, उत्तरसूची आणि नोट्स डाउनलोड करा.",
  },
  "/online-test": {
    title: "NMMS Maharashtra & MSCE Scholarship Practice Tests",
    description: "Practise for NMMS Maharashtra and MSCE Scholarship with timed bilingual MCQs and instant explanations. मराठी व इंग्रजी सराव परीक्षा.",
  },
  "/pyq": {
    title: "Maharashtra Scholarship and NMMS Previous Year Papers",
    description: "Find previous year paper PDFs and bilingual timed practice. शिष्यवृत्ती व NMMS परीक्षेच्या मागील प्रश्नपत्रिका आणि द्विभाषिक सराव.",
  },
  "/syllabus": {
    title: "2026–27 NMMS & MSCE Scholarship Syllabus and Exam Pattern",
    description: "Review the Maharashtra NMMS Class 8 and MSCE Class 4 and 7 paper patterns and subject checklists. मराठीतून २०२६–२७ शिष्यवृत्ती अभ्यासक्रम व परीक्षा पद्धती.",
  },
  "/live-classes": {
    title: "Live Zoom Classes for NMMS Maharashtra & MSCE Scholarship",
    description: "See the Zoom batch schedule and syllabus from Harish Shinde Laturkar. NMMS महाराष्ट्र आणि MSCE शिष्यवृत्तीच्या लाईव्ह वर्गांसाठी प्रवेशाची विनंती करा.",
  },
} as const;

export function getSiteOrigin(): string | undefined {
  const configured = process.env.SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  try {
    const url = new URL(configured || (vercel ? `https://${vercel}` : ""));
    if (url.protocol === "https:" && !url.username && !url.password) return url.origin;
  } catch {
    return undefined;
  }
}

export function allowIndexing(): boolean {
  return Boolean(getSiteOrigin()) && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production");
}

export function pageMetadata(
  path: string,
  { title, description, image }: { title: string; description: string; image?: string },
): Metadata {
  const origin = getSiteOrigin();
  const url = origin ? new URL(path, origin).href : undefined;
  const shareTitle = path === "/" ? title : `${title} | ${academy}`;
  const images = image ? [{ url: image, alt: title }]
    : origin ? [{ url: new URL("/opengraph-image", origin).href, width: 1200, height: 630, alt: academy }]
    : undefined;

  return {
    metadataBase: origin ? new URL(origin) : undefined,
    title: shareTitle,
    description,
    keywords,
    alternates: url ? { canonical: url } : undefined,
    robots: { index: allowIndexing(), follow: allowIndexing() },
    openGraph: {
      type: "website", siteName: academy, title: shareTitle, description, url, images,
      locale: "mr_IN", alternateLocale: ["en_IN"],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}
