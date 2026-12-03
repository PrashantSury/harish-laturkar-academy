"use client";

import { GraduationCap, MapPin, MessageCircle, Play } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { getNavigation, getWhatsAppUrl, phoneDisplay, youtubeHandle, youtubeUrl } from "@/data/content";

export default function Footer() {
  const { lang, copy } = useLanguage();
  return (
    <footer className="border-t border-orange-50/10 bg-neutral-950 text-neutral-300">
      <div className="shell grid gap-10 pt-12 pb-20 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/#home" className="inline-flex items-center gap-3 font-bold text-neutral-50">
            <GraduationCap size={25} className="text-orange-100" aria-hidden="true" />{copy.brand}
          </Link>
          <p className="mt-3 max-w-sm leading-relaxed">{copy.tagline}</p>
          <p className="mt-3 text-sm text-neutral-400">{copy.author}</p>
        </div>
        <div>
          <h2 className="font-bold text-neutral-50">{copy.quickLinks}</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {getNavigation(lang).slice(1).map(({ label, href }) => (
              <li key={href}><Link href={href} className="hover:text-neutral-50 hover:underline">{label}</Link></li>
            ))}
            <li><a href={youtubeUrl} className="inline-flex items-center gap-2 hover:text-neutral-50 hover:underline"><Play size={16} aria-hidden="true" />{youtubeHandle}</a></li>
          </ul>
        </div>
        <div>
          <h2 className="font-bold text-neutral-50">{copy.contact}</h2>
          <div className="mt-3 grid gap-3 text-sm">
            <p className="flex items-center gap-2"><MapPin size={17} aria-hidden="true" />{copy.location}</p>
            <a href={getWhatsAppUrl(copy.messages.general)} className="flex w-fit items-center gap-2 hover:text-neutral-50 hover:underline">
              <MessageCircle size={17} aria-hidden="true" />WhatsApp <span>{phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
