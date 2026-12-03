"use client";

import { MessageCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getWhatsAppUrl } from "@/data/content";

export default function FloatingWhatsApp() {
  const { copy } = useLanguage();
  return (
    <a href={getWhatsAppUrl(copy.messages.general)} aria-label={copy.whatsapp} title={copy.whatsapp} className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 grid size-14 place-items-center rounded-full bg-emerald-700 text-white shadow-lg ring-4 ring-neutral-950 transition-colors hover:bg-emerald-800 sm:right-6">
      <MessageCircle size={27} aria-hidden="true" />
    </a>
  );
}
