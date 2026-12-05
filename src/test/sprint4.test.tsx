import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { enrollInBatch } from "@/app/live-classes/actions";
import { generateMetadata } from "@/app/live-classes/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import LiveClasses from "@/components/LiveClasses";
import { LanguageProvider } from "@/context/LanguageContext";
import { liveCopy } from "@/data/live-copy";
import type { PublicBatch } from "@/data/live-classes";

const backend = vi.hoisted(() => ({ rpc: vi.fn(), getLatestLectures: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createPublicClient: () => ({ rpc: backend.rpc }) }));
vi.mock("@/lib/youtube", () => ({
  hasYouTubeKey: () => Boolean(process.env.YOUTUBE_API_KEY),
  getLatestLectures: backend.getLatestLectures,
}));

const batch: PublicBatch = {
  id: "11111111-2222-4333-8444-555555555555", batch_name: "NMMS weekend batch",
  target_exam: "nmms", timing: "Sunday 10 AM", syllabus_mr: "गणित", syllabus_en: "Math", fee: 500,
};

function enrollment(overrides: Record<string, string> = {}) {
  const data = new FormData();
  for (const [key, value] of Object.entries({
    batch: batch.id, studentName: "Test Student", standard: "8",
    district: "Latur", parentWhatsApp: "9123456789", lang: "mr", ...overrides,
  })) data.set(key, value);
  return data;
}

describe("Sprint 4: enrollment and SEO", () => {
  beforeEach(() => {
    backend.rpc.mockReset();
    backend.getLatestLectures.mockReset();
    vi.stubEnv("SITE_URL", "https://academy.example.test");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("YOUTUBE_API_KEY", undefined);
  });

  it.each([
    ["studentName", ""],
    ["standard", "6"],
    ["district", ""],
    ["parentWhatsApp", "12345"],
    ["batch", "bad"],
    ["website", "filled"],
  ])("rejects invalid %s before calling Supabase", async (field, value) => {
    await expect(enrollInBatch({ status: "idle" }, enrollment({ [field]: value }))).resolves.toEqual({ status: "invalid" });
    expect(backend.rpc).not.toHaveBeenCalled();
  });

  it("saves via the lead RPC before returning an encoded WhatsApp handoff", async () => {
    backend.rpc.mockResolvedValue({ data: batch.batch_name, error: null });
    vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", "10000000000");
    const result = await enrollInBatch({ status: "idle" }, enrollment({ parentWhatsApp: "+91 (९१२३४) ५६७८९" }));
    expect(backend.rpc).toHaveBeenCalledExactlyOnceWith("register_live_batch_lead", {
      p_batch_id: batch.id, p_student_name: "Test Student", p_student_standard: 8,
      p_district: "Latur", p_parent_whatsapp: "+919123456789",
    });
    expect(result.status).toBe("saved");
    if (result.status !== "saved") throw new Error("Expected a saved enrollment");
    const link = new URL(result.whatsappUrl);
    expect(link.origin + link.pathname).toBe("https://wa.me/917666632210");
    expect(link.searchParams.get("text")).toBe(liveCopy.mr.confirm(batch.batch_name, 8));
    expect(link.searchParams.get("text")).not.toMatch(/Test Student|9123456789|Latur/);
  });

  it("keeps the modal open and shows validation feedback for an invalid phone", async () => {
    render(<LanguageProvider><LiveClasses batches={[batch]} /></LanguageProvider>);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: liveCopy.mr.enroll }));
    const modal = within(screen.getByRole("dialog"));
    await user.type(modal.getByLabelText(liveCopy.mr.name), "Test Student");
    await user.selectOptions(modal.getByLabelText(liveCopy.mr.standard), "8");
    await user.type(modal.getByLabelText(liveCopy.mr.district), "Latur");
    await user.type(modal.getByLabelText(liveCopy.mr.phone), "12345");
    await user.click(modal.getByRole("button", { name: liveCopy.mr.submit }));
    expect(await modal.findByRole("alert")).toHaveTextContent(liveCopy.mr.invalid);
    expect(modal.getByLabelText(liveCopy.mr.district)).toHaveValue("Latur");
    expect(backend.rpc).not.toHaveBeenCalled();
  });

  it("does not give a WhatsApp link for closed batches or failed writes", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    backend.rpc.mockResolvedValueOnce({ data: null, error: null });
    backend.rpc.mockResolvedValueOnce({ data: null, error: { code: "TEST" } });
    await expect(enrollInBatch({ status: "idle" }, enrollment())).resolves.toEqual({ status: "closed" });
    await expect(enrollInBatch({ status: "idle" }, enrollment())).resolves.toEqual({ status: "unavailable" });
  });

  it("renders distinct empty and unavailable states", () => {
    const view = render(<LanguageProvider><LiveClasses batches={[]} /></LanguageProvider>);
    expect(screen.getByRole("status")).toHaveTextContent(liveCopy.mr.empty);
    view.rerender(<LanguageProvider><LiveClasses batches={null} /></LanguageProvider>);
    expect(screen.getByRole("status")).toHaveTextContent(liveCopy.mr.unavailable);
  });

  it("generates canonical and share metadata from active batch data", async () => {
    backend.rpc.mockResolvedValue({ data: [batch], error: null });
    const metadata = await generateMetadata();
    expect(metadata.alternates?.canonical).toBe("https://academy.example.test/live-classes");
    expect(metadata.description).toMatch(/1 active batch/);
    expect(metadata.openGraph).toMatchObject({ locale: "mr_IN", alternateLocale: ["en_IN"] });
  });

  it("lists canonical public pages and videos while excluding admin", async () => {
    vi.stubEnv("YOUTUBE_API_KEY", "test-only-key");
    backend.getLatestLectures.mockResolvedValue([{ id: "aaaaaaaaaaa" }]);
    const urls = (await sitemap()).map(({ url }) => url);
    expect(urls).toEqual(["/", "/lectures", "/study-material", "/online-test", "/pyq", "/syllabus", "/live-classes", "/lectures/aaaaaaaaaaa"].map((path) => new URL(path, process.env.SITE_URL).href));
    expect(robots()).toMatchObject({ rules: { disallow: expect.arrayContaining(["/admin"]) }, sitemap: "https://academy.example.test/sitemap.xml" });
  });

  it("blocks preview indexing and degrades without a domain or YouTube", async () => {
    vi.stubEnv("YOUTUBE_API_KEY", "test-only-key");
    backend.getLatestLectures.mockRejectedValue(new Error("YouTube unavailable"));
    expect(await sitemap()).toHaveLength(7);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(await sitemap()).toEqual([]);
    expect(robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SITE_URL", undefined);
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", undefined);
    expect(await sitemap()).toEqual([]);
  });
});
