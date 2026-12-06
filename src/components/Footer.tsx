"use client";

import { GraduationCap, MapPin, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { getNavigation, getWhatsAppUrl, phoneDisplay } from "@/data/content";

const quickLinkPaths = new Set(["/#courses", "/lectures", "/live-classes", "/online-test"]);

export default function Footer() {
  const { lang, copy } = useLanguage();
  const quickLinks = getNavigation(lang).filter(({ href }) => quickLinkPaths.has(href));
  return (
    <footer className="border-t border-line bg-panel text-muted">
      <div className="shell grid gap-10 pt-12 pb-20 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/#home" className="inline-flex items-center gap-3 font-bold text-foreground">
            <GraduationCap size={25} className="text-highlight" aria-hidden="true" />{copy.brand}
          </Link>
          <p className="mt-3 max-w-sm leading-relaxed">{copy.tagline}</p>
          <p className="mt-3 text-sm text-muted">{copy.author}</p>
        </div>
        <div>
          <h2 className="font-bold text-foreground">{copy.quickLinks}</h2>
          <ul className="mt-3 grid gap-2 text-sm">
            {quickLinks.map(({ label, href }) => (
              <li key={href}><Link href={href} className="hover:text-foreground hover:underline">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-bold text-foreground">{copy.contact}</h2>
          <div className="mt-3 grid gap-3 text-sm">
            <p className="flex items-center gap-2"><MapPin size={17} aria-hidden="true" />{copy.location}</p>
            <a href={getWhatsAppUrl(copy.messages.general)} className="flex w-fit items-center gap-2 hover:text-foreground hover:underline">
              <MessageCircle size={17} aria-hidden="true" />WhatsApp <span>{phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
