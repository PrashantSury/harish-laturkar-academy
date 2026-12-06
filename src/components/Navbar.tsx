"use client";

import { useEffect, useRef, useState } from "react";
import { GraduationCap, Languages, Menu, Video, X } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { getNavigation, getWhatsAppUrl } from "@/data/content";

import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { lang, toggleLang, copy } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const links = getNavigation(lang).filter(({ href }) => href !== "/syllabus" && href !== "/study-material");

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-panel/90 backdrop-blur-sm">
      <div className="shell flex min-h-18 items-center justify-between gap-3">
        <Link href="/#home" className="flex min-w-0 items-center gap-2.5" onClick={() => setMenuOpen(false)}>
          <span className="hidden size-10 shrink-0 place-items-center min-[360px]:grid rounded-full border border-line bg-tint text-highlight">
            <GraduationCap size={23} aria-hidden="true" />
          </span>
          <span className="text-sm leading-tight font-bold text-foreground sm:text-base">{copy.brand}</span>
        </Link>
        <nav aria-label={copy.navigation} className="hidden items-center gap-1 rounded-full border border-line bg-tint p-1 xl:flex">
          {links.map(({ label, href }) => (
            <Link key={href} href={href} className="rounded-full px-3 py-2 text-sm font-semibold text-muted hover:bg-tint-strong hover:text-highlight">{label}</Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <button type="button" onClick={toggleLang} aria-label={copy.switchLanguage} className="button button-outline">
            <Languages size={17} aria-hidden="true" />
            <span lang={lang === "mr" ? "en" : "mr"}>{lang === "mr" ? "English" : "मराठी"}</span>
          </button>
          <a href={getWhatsAppUrl(copy.messages.live)} className="button button-outline hidden xl:inline-flex">
            <Video size={17} aria-hidden="true" />{copy.join}
          </a>
          <button ref={menuButton} type="button" aria-label={menuOpen ? copy.closeMenu : copy.openMenu} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)} className="grid size-11 place-items-center rounded-full border border-line text-foreground xl:hidden">
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <nav id="mobile-navigation" hidden={!menuOpen} aria-label={copy.navigation} className="absolute inset-x-0 top-full border-y border-line bg-panel/90 backdrop-blur-sm shadow-xl xl:hidden">
        <div className="shell grid gap-1 py-4">
          {links.map(({ label, href }) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-3 font-semibold text-foreground hover:bg-tint-strong">{label}</Link>
          ))}
          <a href={getWhatsAppUrl(copy.messages.live)} onClick={() => setMenuOpen(false)} className="button button-primary mt-2 justify-self-start">
            <Video size={17} aria-hidden="true" />{copy.join}
          </a>
        </div>
      </nav>
    </header>
  );
}
