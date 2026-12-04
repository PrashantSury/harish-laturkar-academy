import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { LanguageProvider } from "@/context/LanguageContext";
import { pageMetadata, publicPages } from "@/lib/seo";
import { themeKey } from "@/data/theme";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
});

export const metadata: Metadata = pageMetadata("/", publicPages["/"]);

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mr" suppressHydrationWarning className={`${inter.variable} ${devanagari.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try { if (localStorage.getItem(${JSON.stringify(themeKey)}) === "light") document.documentElement.dataset.theme = "light"; } catch {}` }} />
      </head>
      <body className="flex min-h-screen flex-col antialiased">
        <LanguageProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingWhatsApp />
        </LanguageProvider>
      </body>
    </html>
  );
}