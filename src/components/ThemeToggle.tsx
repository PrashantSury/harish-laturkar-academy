"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { themeKey, type Theme } from "@/data/theme";

const themeChange = "academy-theme-change";

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribe(onChange: () => void) {
  function sync(event: StorageEvent) {
    if (event.key !== themeKey && event.key !== null) return;
    document.documentElement.dataset.theme = event.newValue === "light" ? "light" : "dark";
    onChange();
  }

  window.addEventListener(themeChange, onChange);
  window.addEventListener("storage", sync);
  return () => {
    window.removeEventListener(themeChange, onChange);
    window.removeEventListener("storage", sync);
  };
}

export default function ThemeToggle() {
  const { lang } = useLanguage();
  const light = useSyncExternalStore(subscribe, readTheme, () => "dark") === "light";
  const label = lang === "mr" ? "फिकट रंगसंगती" : "Light theme";

  function toggle() {
    const next = readTheme() === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(themeKey, next);
    } catch {
      // The toggle still works when the browser blocks storage.
    }
    window.dispatchEvent(new Event(themeChange));
  }

  return (
    <button type="button" onClick={toggle} aria-label={label} aria-pressed={light} title={label} className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-highlight hover:bg-tint-strong">
      <Sun size={19} className="theme-sun" aria-hidden="true" />
      <Moon size={19} className="theme-moon" aria-hidden="true" />
    </button>
  );
}
