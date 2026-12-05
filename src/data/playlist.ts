import { normalizeLectureText } from "./lectures";

export const paperClasses = ["4th-5th", "7th", "8th-scholarship", "nmms"] as const;
export const playlistClasses = [...paperClasses, "foundation-all"] as const;
export const playlistSubjects = ["math", "mat", "english", "marathi", "science-social", "all-subjects"] as const;
export type PlaylistClass = typeof playlistClasses[number];
export type PlaylistSubject = typeof playlistSubjects[number];
export type Playlist = { id: string; title: string; description?: string; videoCount: number | null; thumbnail?: string };
export type Episode = { id: string; videoId: string; title: string };
export const classLabels = {
  mr: { "4th-5th": "४ थी / ५ वी शिष्यवृत्ती", "7th": "७ वी शिष्यवृत्ती", "8th-scholarship": "८ वी शिष्यवृत्ती", nmms: "NMMS (इयत्ता ८ वी)", "foundation-all": "विषयनिहाय युक्त्या (सर्व इयत्ता)" },
  en: { "4th-5th": "Class 4 & 5 Scholarship", "7th": "Class 7 Scholarship", "8th-scholarship": "Class 8 Scholarship", nmms: "NMMS (Class 8)", "foundation-all": "Topic-Wise Tricks (All Classes)" },
};
export const subjectLabels = {
  mr: { math: "गणित", mat: "बुद्धिमत्ता (MAT)", english: "इंग्रजी", marathi: "मराठी", "science-social": "विज्ञान व समाजशास्त्र", "all-subjects": "सर्व विषय" },
  en: { math: "Mathematics", mat: "Mental Ability (MAT)", english: "English", marathi: "Marathi", "science-social": "Science & Social Science", "all-subjects": "All Subjects" },
};

const classRules: [PlaylistClass, RegExp][] = [
  ["nmms", /\bnmms\b|एन\.?\s*एम\.?\s*एम\.?\s*एस/u],
  ["7th", /\b7\s*th\b|7\s*वी|\bsatvi\b|सातवी/u],
  ["8th-scholarship", /\b8\s*th\b|8\s*वी|आठवी/u],
  ["4th-5th", /\b[45]\s*th\b|4\s*थी|5\s*वी|चौथी|पाचवी|उन्हाळी/u],
];
const subjectRules: [PlaylistSubject, RegExp][] = [
  ["mat", /बुद्धिमत्ता|बुध्दिमत्ता|\bmat\b|reasoning|सांकेतिक|चुकीचे पद|मालिका|आकृती/u],
  ["math", /गणित|\bmath(?:s|ematics)?\b|शेकडेवारी|क्षेत्रफळ|संख्या/u],
  ["science-social", /विज्ञान|science|सामाजिक|समाजशास्त्र|इतिहास|भूगोल|history|geography/u],
  ["english", /\benglish\b(?!\s+medium)|इंग्रजी(?!\s*माध्यम)/u],
  ["marathi", /\bmarathi\b(?!\s+medium)|मराठी(?!\s*माध्यम)/u],
];

export function classifyPlaylist(title: string, description: string) {
  const heading = normalizeLectureText(title);
  const details = normalizeLectureText(description);
  const classify = <T extends string>(rules: [T, RegExp][]) =>
    rules.find(([, pattern]) => pattern.test(heading))?.[0] ??
    rules.find(([, pattern]) => pattern.test(details))?.[0];
  return {
    examClass: classRules.find(([, pattern]) => pattern.test(heading))?.[0]
      ?? (/^(?:सांकेतिक भाषा|शेकडेवारी|चुकीचे पद ओळखणे)(?:\s|$)/u.test(heading.trim()) ? "foundation-all" : classify(classRules) ?? "foundation-all"),
    subject: classify(subjectRules) ?? "all-subjects",
    language: /[\u0900-\u097F]/u.test(title) || /\bmarathi\b/i.test(description) ? "mr" as const : "en" as const,
  };
}

export const seedPlaylists: Playlist[] = [
  ["PLp8OxK0vkMwb5jFsPgW_0E0dxkPvhy046", "NMMS", "Marathi medium"],
  ["PLp8OxK0vkMwai4jfhEuHOA6C14VUy4HEh", "8 th Scholarship", "Marathi medium"],
  ["PLp8OxK0vkMwb2lYB8Q2IPROgrVjimCbTW", "7th Scholarship Maths 7 वी शिष्यवृत्ती गणित", ""],
  ["PLSqeDesdV5P8", "7th Scholarship English", ""],
  ["PLp8OxK0vkMwZarMK_M78yry4D_0mH6Myk", "सांकेतिक भाषा", ""],
  ["PLp8OxK0vkMwb8sI7vZn5RgViOvFG70pJp", "चुकीचे पद ओळखणे", ""],
  ["PLp8OxK0vkMwZbhpMr6M1kP51k33XlqOKk", "शेकडेवारी", ""],
  ["PLp8OxK0vkMwaAig-znmwKTb6TuDseOjcU", "उन्हाळी वर्ग 2025", ""],
].map(([id, title, description]) => ({ id, title, description, videoCount: null }));
