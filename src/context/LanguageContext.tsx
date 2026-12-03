"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { content, type Language } from "@/data/content";

type LanguageContextValue = {
  lang: Language;
  toggleLang: () => void;
  copy: (typeof content)[Language];
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>("mr");

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function toggleLang() {
    setLang((current) => current === "mr" ? "en" : "mr");
  }

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, copy: content[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
