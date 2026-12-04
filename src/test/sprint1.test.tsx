import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import Navbar from "@/components/Navbar";
import { LanguageProvider } from "@/context/LanguageContext";
import { content, getWhatsAppUrl } from "@/data/content";

describe("Sprint 1: bilingual UI and funnels", () => {
  it("defaults to Marathi and switches the navbar and home content to English", async () => {
    render(<LanguageProvider><Navbar /><Home /></LanguageProvider>);
    expect(document.documentElement).toHaveAttribute("lang", "mr");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(content.mr.headline);
    await userEvent.click(screen.getByRole("button", { name: content.mr.switchLanguage }));
    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(content.en.headline);
    expect(screen.getByRole("link", { name: content.en.brand })).toBeInTheDocument();
  });

  it("renders all four exam cards and their inquiry and lecture links", () => {
    render(<LanguageProvider><Home /></LanguageProvider>);
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(4);
    for (const [index, card] of cards.entries()) {
      expect(within(card).getByRole("heading")).toHaveTextContent(content.mr.courses[index].title);
      expect(within(card).getByRole("link", { name: new RegExp(content.mr.enquire) }).getAttribute("href")).toContain("https://wa.me/");
      expect(within(card).getByRole("link", { name: content.mr.watch })).toHaveAttribute("href", expect.stringContaining("youtube.com"));
    }
  });

  it("round-trips Devanagari inquiry text and targets the academy number by default", () => {
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", undefined);
    const message = "नमस्कार, NMMS वर्गाची माहिती हवी आहे!";
    const link = new URL(getWhatsAppUrl(message));
    expect(link.origin + link.pathname).toBe("https://wa.me/917666632210");
    expect(link.search).toContain("%E0%A4");
    expect(link.searchParams.get("text")).toBe(message);
    render(<LanguageProvider><FloatingWhatsApp /></LanguageProvider>);
    expect(screen.getByRole("link", { name: content.mr.whatsapp }).getAttribute("href")).toContain("/917666632210?");
  });
});
