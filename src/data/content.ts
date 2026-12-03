import { lectureCopy } from "./lecture-copy";

export type Language = "mr" | "en";

type Course = {
  badge: string;
  title: string;
  description: string;
  subjects: number[];
};

type AcademyContent = {
  brand: string;
  author: string;
  tagline: string;
  nav: [string, string, string, string, string];
  navigation: string;
  openMenu: string;
  closeMenu: string;
  switchLanguage: string;
  heroBadge: string;
  headline: string;
  highlight: string;
  subtitle: string;
  join: string;
  watchFree: string;
  stats: [string, string, string, string];
  coursesTitle: string;
  coursesIntro: string;
  courses: [Course, Course, Course, Course];
  subjects: [string, string, string, string];
  enquire: string;
  watch: string;
  parentTitle: string;
  parentCopy: string;
  whatsapp: string;
  location: string;
  quickLinks: string;
  contact: string;
  messages: {
    general: string;
    live: string;
    parents: string;
    study: string;
    practice: string;
    course: (title: string) => string;
  };
};

export const youtubeUrl = "https://www.youtube.com/@harishshindelaturkar";
export const youtubeHandle = "@harishshindelaturkar";
export const phoneDisplay = "7666632210";

export function getWhatsAppUrl(message: string): string {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917666632210";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const content: Record<Language, AcademyContent> = {
  mr: {
    brand: "हरीश लातूरकर अकॅडमी",
    author: "हरीश शिंदे लातूरकर",
    tagline: "महाराष्ट्र शिष्यवृत्ती आणि NMMS परीक्षांसाठी मराठीतून मार्गदर्शन.",
    nav: ["मुख्यपृष्ठ", "अभ्यासक्रम", "अभ्यास साहित्य", "लाईव्ह वर्ग", "सराव परीक्षा"],
    navigation: "मुख्य नेव्हिगेशन",
    openMenu: "मेनू उघडा",
    closeMenu: "मेनू बंद करा",
    switchLanguage: "Switch to English",
    heroBadge: "महाराष्ट्र शिष्यवृत्ती व NMMS",
    headline: "शिष्यवृत्ती परीक्षेची तयारी",
    highlight: "आपल्या मराठीत",
    subtitle: "इयत्ता ४ थी, ५ वी, ७ वी आणि ८ वीच्या विद्यार्थ्यांसाठी मोफत व्हिडिओ, गणित व बुद्धिमत्तेच्या सोप्या युक्त्या आणि दररोज Zoom वर्ग.",
    join: "Zoom लाईव्ह बॅचमध्ये सहभागी व्हा",
    watchFree: "मोफत व्याख्याने पाहा",
    stats: ["५००+ मोफत व्हिडिओ व्याख्याने", "गणित व MAT च्या युक्त्या", "दररोज Zoom लाईव्ह वर्ग", "मागील प्रश्नपत्रिकांचे मोफत PDF"],
    coursesTitle: "अभ्यासक्रम निवडा",
    coursesIntro: "इयत्ता आणि परीक्षेनुसार तयारी सुरू करा.",
    courses: [
      { badge: "इयत्ता ८ वी", title: "NMMS परीक्षा", description: "MAT मधील तर्कशक्ती आणि SAT मधील गणित, विज्ञान व सामाजिक शास्त्राचा सराव.", subjects: [0, 1, 2, 3] },
      { badge: "इयत्ता ७ वी", title: "७ वी शिष्यवृत्ती", description: "गणित व बुद्धिमत्तेच्या संकल्पना समजून घ्या आणि परीक्षेच्या धर्तीवर प्रश्न सोडवा.", subjects: [0, 1] },
      { badge: "इयत्ता ४ थी / ५ वी", title: "४ थी / ५ वी शिष्यवृत्ती", description: "सोप्या उदाहरणांमधून मूलभूत गणित आणि तर्कशक्तीचा पाया पक्का करा.", subjects: [0, 1] },
      { badge: "इयत्ता ४ थी ते ८ वी", title: "गणित व MAT च्या सोप्या युक्त्या", description: "गणना, संख्या मालिका आणि तर्कशक्तीचे प्रश्न कमी वेळेत सोडवण्याचा सराव करा.", subjects: [0, 1] },
    ],
    subjects: ["गणित", "बुद्धिमत्ता", "विज्ञान", "सामाजिक शास्त्र"],
    enquire: "चौकशी करा",
    watch: "व्याख्याने पाहा",
    parentTitle: "तुमच्या मुलासाठी योग्य बॅच शोधत आहात?",
    parentCopy: "बॅचच्या वेळा आणि मोफत प्रात्यक्षिक वर्गाची माहिती WhatsApp वर विचारा.",
    whatsapp: "WhatsApp वर चौकशी करा",
    location: "लातूर, महाराष्ट्र",
    quickLinks: "महत्त्वाचे दुवे",
    contact: "संपर्क",
    messages: {
      general: "नमस्कार, मला हरीश लातूरकर अकॅडमीच्या अभ्यासक्रमांची माहिती हवी आहे.",
      live: "नमस्कार, मला Zoom लाईव्ह बॅचच्या वेळा आणि प्रवेशाची माहिती हवी आहे.",
      parents: "नमस्कार, माझ्या मुलासाठी बॅचच्या वेळा आणि मोफत प्रात्यक्षिक वर्गाची माहिती हवी आहे.",
      study: "नमस्कार, मला अभ्यास साहित्य आणि मागील प्रश्नपत्रिकांचे PDF हवे आहेत.",
      practice: "नमस्कार, मला सराव परीक्षांची माहिती हवी आहे.",
      course: (title) => `नमस्कार, मला ${title} या अभ्यासक्रमाची माहिती हवी आहे.`,
    },
  },
  en: {
    brand: "Harish Laturkar Academy",
    author: "Harish Shinde Laturkar",
    tagline: "Marathi-medium preparation for Maharashtra Scholarship and NMMS exams.",
    nav: ["Home", "Courses", "Study Material", "Live Classes", "Practice Test"],
    navigation: "Main navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    switchLanguage: "मराठीत पहा",
    heroBadge: "Maharashtra Scholarship & NMMS",
    headline: "Prepare for scholarship exams",
    highlight: "in Marathi",
    subtitle: "Free video lessons, simple Math and MAT tricks, and daily Zoom classes for students in Classes 4, 5, 7, and 8.",
    join: "Join Zoom Live Batch",
    watchFree: "Watch Free Lectures",
    stats: ["500+ Free Video Lectures", "Math & MAT Tricks", "Daily Zoom Live Classes", "Free PYQ PDFs"],
    coursesTitle: "Explore courses",
    coursesIntro: "Choose your class or exam to start preparing.",
    courses: [
      { badge: "Class 8", title: "NMMS Exam – Class 8", description: "Practise MAT reasoning and prepare for SAT mathematics, science, and social science.", subjects: [0, 1, 2, 3] },
      { badge: "Class 7", title: "7th Standard Scholarship", description: "Build your mathematics and reasoning skills with exam-style questions.", subjects: [0, 1] },
      { badge: "Classes 4 & 5", title: "4th/5th Standard Scholarship", description: "Strengthen your foundations in arithmetic and logical reasoning with simple examples.", subjects: [0, 1] },
      { badge: "Classes 4–8", title: "Math & MAT Short Tricks", description: "Practise faster ways to solve calculations, number patterns, and reasoning questions.", subjects: [0, 1] },
    ],
    subjects: ["Mathematics", "Reasoning", "Science", "Social Science"],
    enquire: "Enquire Now",
    watch: "Watch Lectures",
    parentTitle: "Looking for the right batch for your child?",
    parentCopy: "Ask us on WhatsApp about batch timings and a free demo class.",
    whatsapp: "Enquire on WhatsApp",
    location: "Latur, Maharashtra",
    quickLinks: "Quick links",
    contact: "Contact",
    messages: {
      general: "Hello, I’d like to learn about the courses at Harish Laturkar Academy.",
      live: "Hello, I’d like to know the Zoom live batch timings and how to join.",
      parents: "Hello, I’d like to ask about batch timings and a free demo class for my child.",
      study: "Hello, I’d like information about study materials and previous-year question paper PDFs.",
      practice: "Hello, I’d like information about practice tests.",
      course: (title) => `Hello, I’d like to learn more about the ${title} course.`,
    },
  },
};

export function getNavigation(lang: Language) {
  const { nav, messages } = content[lang];
  return [
    { label: nav[0], href: "/#home" },
    { label: nav[1], href: "/#courses" },
    { label: lectureCopy[lang].nav, href: "/lectures" },
    { label: nav[2], href: getWhatsAppUrl(messages.study) },
    { label: nav[3], href: "/#live-classes" },
    { label: nav[4], href: getWhatsAppUrl(messages.practice) },
  ];
}
