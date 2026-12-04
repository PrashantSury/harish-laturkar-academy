import type { BilingualText } from "./academy-resources";
import type { Exam, Subject } from "./lectures";

const bilingual = (en: string, mr: string): BilingualText => ({ en, mr });
const scholarshipPortal = "https://2027.puppssmsce.in/";
const pdfBase = "https://mscepuppss.s3.ap-south-1.amazonaws.com/Exam_Information/Syllabus";

export const syllabusIds = ["nmms", "scholarship-7-8", "scholarship-4-5", "math-mat"] as const;
export type SyllabusId = (typeof syllabusIds)[number];

export type SyllabusSubject = {
  title: BilingualText;
  filter: Subject;
  questions?: number;
  marks?: number;
  topics: readonly BilingualText[];
  officialPdf?: string;
};

type Paper = { title: BilingualText; subjects: readonly SyllabusSubject[] };
type Program = {
  tab: BilingualText;
  title: BilingualText;
  note: BilingualText;
  lectureExam?: Exam;
  officialSource?: string;
  duration?: number;
  accessibleDuration?: number;
  qualifying?: BilingualText;
  papers: readonly Paper[];
  modules?: readonly SyllabusSubject[];
};

function subject(
  title: BilingualText, filter: Subject, topics: readonly BilingualText[],
  weight?: [questions: number, marks: number], officialPdf?: string,
): SyllabusSubject {
  return { title, filter, topics, questions: weight?.[0], marks: weight?.[1], officialPdf };
}

const maths = bilingual("Mathematics", "गणित");
const first = bilingual("First Language — Marathi", "प्रथम भाषा — मराठी");
const third = bilingual("Third Language — English", "तृतीय भाषा — इंग्रजी");
const intelligence = bilingual("Intelligence Test", "बुद्धिमत्ता चाचणी");

export const syllabus: Record<SyllabusId, Program> = {
  nmms: {
    tab: bilingual("NMMS (Class 8)", "NMMS (इयत्ता ८ वी)"),
    title: bilingual("Maharashtra NMMS · Class 8", "महाराष्ट्र NMMS · इयत्ता ८ वी"),
    note: bilingual("National Means-cum-Merit Scholarship. SAT draws on the Classes 7 and 8 Maharashtra State Board syllabus. Use the topic lists as a preparation checklist.", "राष्ट्रीय आर्थिक दुर्बल घटक विद्यार्थ्यांसाठी शिष्यवृत्ती योजना. SAT साठी महाराष्ट्र राज्य मंडळाचा इयत्ता ७ वी व ८ वीचा अभ्यासक्रम आहे. खालील मुद्दे तयारीसाठी वापरा."),
    lectureExam: "nmms", officialSource: "https://2027.mscenmms.in/", duration: 90, accessibleDuration: 120,
    qualifying: bilingual("Minimum qualifying marks across MAT and SAT combined: 40%, or 32% for SC, ST and eligible candidates with disabilities.", "MAT व SAT एकत्रित किमान पात्रता गुण ४०%; अनुसूचित जाती, अनुसूचित जमाती आणि पात्र दिव्यांग विद्यार्थ्यांसाठी ३२%."),
    papers: [
      { title: bilingual("Paper 1 · Mental Ability Test (MAT)", "पेपर १ · बौद्धिक क्षमता चाचणी (MAT)"), subjects: [
        subject(bilingual("Mental Ability Test", "बौद्धिक क्षमता चाचणी"), "mat", [
          bilingual("Analogy", "समसंबंध"), bilingual("Classification", "वर्गीकरण"),
          bilingual("Number and alphabet series", "संख्या व अक्षरमालिका"), bilingual("Coding and decoding", "सांकेतिक भाषा"),
          bilingual("Pattern recognition and hidden figures", "आकृतिबंध ओळख व लपलेल्या आकृत्या"),
          bilingual("Water and mirror images", "पाण्यातील व आरशातील प्रतिमा"),
          bilingual("Venn diagrams", "व्हेन आकृत्या"), bilingual("Blood relations", "रक्तसंबंध"),
          bilingual("Calendar and clock", "दिनदर्शिका व घड्याळ"), bilingual("Cubes and dice", "घन व फासे"),
        ], [90, 90]),
      ] },
      { title: bilingual("Paper 2 · Scholastic Aptitude Test (SAT)", "पेपर २ · शालेय क्षमता चाचणी (SAT)"), subjects: [
        subject(bilingual("General Science", "सामान्य विज्ञान"), "science", [
          bilingual("Force and pressure; light and sound", "बल व दाब; प्रकाश व ध्वनी"),
          bilingual("Electricity and magnetism", "विद्युत व चुंबकत्व"),
          bilingual("Metals and non-metals; chemical changes", "धातू व अधातू; रासायनिक बदल"),
          bilingual("Cell structure and microorganisms", "पेशीरचना व सूक्ष्मजीव"),
          bilingual("Human body systems", "मानवी शरीरातील संस्था"), bilingual("Disaster management", "आपत्ती व्यवस्थापन"),
        ], [35, 35]),
        subject(bilingual("Social Science", "सामाजिक शास्त्र"), "social", [
          bilingual("History: modern India, the freedom struggle and Maharashtra’s contribution", "इतिहास: आधुनिक भारत, स्वातंत्र्यलढा आणि महाराष्ट्राचे योगदान"),
          bilingual("Civics: Constitution, Parliament, judiciary and local self-government", "नागरिकशास्त्र: संविधान, संसद, न्यायव्यवस्था व स्थानिक स्वराज्य संस्था"),
          bilingual("Geography: Earth’s interior, humidity and clouds, ocean currents, population and industries", "भूगोल: पृथ्वीचे अंतरंग, आर्द्रता व ढग, सागरी प्रवाह, लोकसंख्या व उद्योग"),
        ], [35, 35]),
        subject(maths, "math", [
          bilingual("Rational and irrational numbers", "परिमेय व अपरिमेय संख्या"), bilingual("Algebraic expressions and equations", "बीजगणितीय राशी व समीकरणे"),
          bilingual("Ratio and proportion; percentage", "गुणोत्तर व प्रमाण; शेकडेवारी"),
          bilingual("Profit and loss; simple and compound interest", "नफा-तोटा; सरळव्याज व चक्रवाढ व्याज"),
          bilingual("Area and volume: quadrilaterals, circle and cylinder", "क्षेत्रफळ व घनफळ: चौकोन, वर्तुळ व वृत्तचिती"),
          bilingual("Statistics", "सांख्यिकी"),
        ], [20, 20]),
      ] },
    ],
  },
  "scholarship-7-8": {
    tab: bilingual("7th / 8th Scholarship", "७ वी / ८ वी शिष्यवृत्ती"),
    title: bilingual("MSCE Upper Primary Scholarship · Class 7", "MSCE उच्च प्राथमिक शिष्यवृत्ती · इयत्ता ७ वी"),
    note: bilingual("Class 7 is the advertised 2027 exam. Class 8 refers to the legacy Pre Secondary Scholarship. This checklist focuses on Marathi-medium preparation for Class 7.", "२०२७ च्या जाहिरातीनुसार परीक्षा इयत्ता ७ वीची आहे. इयत्ता ८ वी हा पूर्वीच्या पूर्व माध्यमिक शिष्यवृत्ती परीक्षेचा संदर्भ आहे. ही यादी इयत्ता ७ वीच्या मराठी माध्यमाच्या तयारीसाठी आहे."),
    lectureExam: "seventh", officialSource: scholarshipPortal, duration: 90,
    papers: [
      { title: bilingual("Paper 1 · Marathi and Mathematics", "पेपर १ · मराठी व गणित"), subjects: [
        subject(first, "marathi", [
          bilingual("Reading comprehension", "आकलन"), bilingual("Synonyms, antonyms and figurative words", "समानार्थी, विरुद्धार्थी व अलंकारिक शब्द"),
          bilingual("Proverbs and idioms", "म्हणी व वाक्प्रचार"), bilingual("Parts of speech, tense, voice, compounds and punctuation", "शब्दांच्या जाती, काळ, प्रयोग, समास व विरामचिन्हे"),
        ], [25, 50]),
        subject(maths, "math", [
          bilingual("Number sense, operations and fractions", "संख्याज्ञान, संख्यांवरील क्रिया व अपूर्णांक"),
          bilingual("Angles, triangles, quadrilaterals and circles", "कोन, त्रिकोण, चौकोन व वर्तुळ"),
          bilingual("Measurement, area and volume", "महत्त्वमापन, क्षेत्रफळ व घनफळ"),
          bilingual("Percentage, profit and loss, simple interest", "शेकडेवारी, नफा-तोटा व सरळव्याज"),
          bilingual("Algebra and data handling", "बीजगणित व माहिती व्यवस्थापन"),
        ], [50, 100]),
      ] },
      { title: bilingual("Paper 2 · English and Intelligence", "पेपर २ · इंग्रजी व बुद्धिमत्ता"), subjects: [
        subject(third, "english", [
          bilingual("Vocabulary and word puzzles", "शब्दसंग्रह व शब्दकोडी"),
          bilingual("Parts of speech and tenses", "शब्दांच्या जाती व काळ"),
          bilingual("Direct and indirect speech; sentence types", "प्रत्यक्ष व अप्रत्यक्ष कथन; वाक्यांचे प्रकार"),
          bilingual("Comprehension and cloze passages", "आकलन व उताऱ्यातील रिकाम्या जागा भरणे"),
        ], [25, 50]),
        subject(intelligence, "mat", [
          bilingual("Comprehension, classification and series", "आकलन, वर्गीकरण व क्रमसंबंध"),
          bilingual("Logical reasoning and inference", "तर्कसंगती व अनुमान"),
          bilingual("Reflections and puzzles", "प्रतिबिंब व कूटप्रश्न"), bilingual("Emotional and social intelligence", "भावनिक व सामाजिक बुद्धिमत्ता"),
        ], [50, 100]),
      ] },
    ],
  },
  "scholarship-4-5": {
    tab: bilingual("4th / 5th Scholarship", "४ थी / ५ वी शिष्यवृत्ती"),
    title: bilingual("MSCE Primary Scholarship · Class 4", "MSCE प्राथमिक शिष्यवृत्ती · इयत्ता ४ थी"),
    note: bilingual("Class 4 is the advertised 2027 exam. Class 5 refers to the legacy Pre Upper Primary Scholarship. This checklist focuses on Marathi-medium preparation for Class 4.", "२०२७ च्या जाहिरातीनुसार परीक्षा इयत्ता ४ थीची आहे. इयत्ता ५ वी हा पूर्वीच्या पूर्व उच्च प्राथमिक शिष्यवृत्ती परीक्षेचा संदर्भ आहे. ही यादी इयत्ता ४ थीच्या मराठी माध्यमाच्या तयारीसाठी आहे."),
    lectureExam: "fourth", officialSource: scholarshipPortal, duration: 90,
    papers: [
      { title: bilingual("Paper 1 · Marathi and Mathematics", "पेपर १ · मराठी व गणित"), subjects: [
        subject(first, "marathi", [
          bilingual("Prose and poetry comprehension", "उतारा व कविता आकलन"),
          bilingual("Vocabulary, paired words, idioms and proverbs", "शब्दसंग्रह, जोडशब्द, वाक्प्रचार व म्हणी"),
          bilingual("Singular and plural; gender", "वचन व लिंग"),
          bilingual("Nouns, pronouns, adjectives and verbs", "नाम, सर्वनाम, विशेषण व क्रियापद"),
        ], [25, 50], `${pdfBase}/PSE_4TH/1_MARATHI_MEDIUM/4TH_1_MARATHI_MEDIUM_FL.pdf`),
        subject(maths, "math", [
          bilingual("Number sense: Roman numerals, even and odd numbers, and primes", "संख्याज्ञान: रोमन संख्या, सम-विषम व मूळ संख्या"),
          bilingual("Addition, subtraction, multiplication and division", "बेरीज, वजाबाकी, गुणाकार व भागाकार"),
          bilingual("Fractions", "अपूर्णांक"),
          bilingual("Length, mass, capacity, time, coins and notes", "लांबी, वस्तुमान, धारकता, कालमापन, नाणी व नोटा"),
          bilingual("Perimeter, area and pictographs", "परिमिती, क्षेत्रफळ व चित्रलेख"),
        ], [50, 100]),
      ] },
      { title: bilingual("Paper 2 · English and Intelligence", "पेपर २ · इंग्रजी व बुद्धिमत्ता"), subjects: [
        subject(third, "english", [
          bilingual("Letters and sounds; rhyming words", "अक्षरे व ध्वनी; यमक जुळणारे शब्द"),
          bilingual("Opposites, singular and plural", "विरुद्धार्थी शब्द व एकवचन-अनेकवचन"),
          bilingual("Articles and prepositions", "उपपदे (Articles) व शब्दयोगी अव्यये (Prepositions)"),
          bilingual("Greetings, days and months", "अभिवादन, वार व महिने"),
          bilingual("Reading short passages", "लहान उताऱ्यांचे वाचन"),
        ], [25, 50]),
        subject(intelligence, "mat", [
          bilingual("Following instructions", "सूचनापालन"), bilingual("Number and alphabet series", "संख्या व अक्षरमालिका"),
          bilingual("Analogy and odd one out", "सहसंबंध व गटात न बसणारे पद"),
          bilingual("Counting figures", "आकृत्यांची मोजणी"),
          bilingual("Mirror and water images", "आरशातील व पाण्यातील प्रतिमा"),
          bilingual("Calendar and clock", "दिनदर्शिका व घड्याळ"),
        ], [50, 100]),
      ] },
    ],
  },
  "math-mat": {
    tab: bilingual("Math & MAT Tricks", "गणित व MAT युक्त्या"),
    title: bilingual("Math & Reasoning Foundation", "गणित व तर्कशक्तीचा पाया"),
    note: bilingual("Academy practice modules for Navodaya JNVST and Olympiad preparation. Paper patterns vary by exam.", "नवोदय JNVST व ऑलिम्पियाडच्या तयारीसाठी अकॅडमीचे सराव घटक. प्रश्नपत्रिकेचे स्वरूप परीक्षेनुसार बदलते."),
    papers: [],
    modules: [
      subject(bilingual("Calculation shortcuts", "जलद गणनेच्या युक्त्या"), "math", [
        bilingual("Fast Vedic calculation tricks", "वैदिक गणिताच्या जलद युक्त्या"),
        bilingual("Number system and divisibility rules", "संख्या पद्धती व विभाज्यतेच्या कसोट्या"),
        bilingual("LCM and HCF shortcuts", "लसावी व मसावीच्या युक्त्या"),
        bilingual("Converting fractions and percentages", "अपूर्णांक व टक्केवारीचे रूपांतर"),
        bilingual("Visual formulas for area, perimeter and volume", "क्षेत्रफळ, परिमिती व घनफळाची सूत्रे चित्रांसह"),
      ]),
      subject(bilingual("Non-verbal spatial reasoning", "अशाब्दिक अवकाशीय बुद्धिमत्ता"), "mat", [
        bilingual("Mirror images", "आरशातील प्रतिमा"),
        bilingual("Paper folding", "कागदाची घडी"),
        bilingual("Embedded figures", "लपलेल्या आकृत्या"),
      ]),
    ],
  },
};

export function selectSyllabus(value: string | string[] | undefined): SyllabusId {
  return syllabusIds.find((id) => id === value) ?? "nmms";
}
