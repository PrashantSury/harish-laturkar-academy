import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AdminPage from "@/app/admin/page";
import AdminLoginPage from "@/app/admin/login/page";
import OnlineTestPage from "@/app/online-test/page";
import StudyMaterialPage from "@/app/study-material/page";
import { PracticeCatalog, StudyVault } from "@/components/ResourceCatalog";
import { LanguageProvider } from "@/context/LanguageContext";
import { type Quiz, type StudyMaterial } from "@/data/academy-resources";
import { resourceCopy } from "@/data/resource-copy";

const auth = vi.hoisted(() => ({ getClaims: vi.fn() }));
vi.mock("@supabase/ssr", () => ({ createServerClient: () => ({ auth }) }));
vi.mock("next/headers", () => ({ cookies: async () => ({ getAll: () => [] }) }));

const material: StudyMaterial = {
  id: "material", exam_category: "nmms", title: "NMMS answer key",
  subject: "Math", created_at: "2026-01-01", file_url: "https://example.test/nmms.pdf",
};
const quiz: Quiz = {
  id: "quiz", title: "Math practice", exam_category: "nmms",
  questions_json: {
    duration_minutes: 1,
    questions: [{
      prompt: { en: "What is 2 + 2?", mr: "२ + २ किती?" },
      options: ["3", "4", "5", "6"].map((answer) => ({ mr: answer, en: answer })),
      correct_index: 1,
      explanation: { en: "Two plus two is four.", mr: "दोन अधिक दोन म्हणजे चार." },
    }],
  },
};

describe("Sprint 3: materials, quizzes and teacher access", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", undefined);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", undefined);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", undefined);
    auth.getClaims.mockReset();
  });

  it("filters PDF materials by class and retains their download link", async () => {
    render(<LanguageProvider><StudyVault materials={[
      material, { ...material, id: "paper", exam_category: "class-4", title: "Class 4 question paper" },
    ]} /></LanguageProvider>);
    expect(screen.getByRole("link", { name: /NMMS answer key/ })).toHaveAttribute("href", material.file_url);
    await userEvent.click(screen.getByRole("button", { name: "इयत्ता ४ थी" }));
    expect(screen.getByRole("link", { name: /Class 4 question paper/ })).toHaveAttribute("download");
    expect(screen.queryByText(material.title)).not.toBeInTheDocument();
  });

  it("starts a quiz, accepts an answer, and shows the score and explanation", async () => {
    render(<LanguageProvider><PracticeCatalog quizzes={[quiz]} /></LanguageProvider>);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: resourceCopy.mr.start }));
    expect(screen.getByRole("timer")).toHaveTextContent("1:00");
    await user.click(screen.getByRole("radio", { name: "4" }));
    await user.click(screen.getByRole("button", { name: resourceCopy.mr.finish }));
    expect(screen.getByText(resourceCopy.mr.score(1, 1))).toBeVisible();
    expect(screen.getByText(quiz.questions_json.questions[0].explanation.mr)).toBeVisible();
  });

  it("counts down and auto-submits unanswered questions at the deadline", async () => {
    vi.useFakeTimers();
    render(<LanguageProvider><PracticeCatalog quizzes={[quiz]} /></LanguageProvider>);
    fireEvent.click(screen.getByRole("button", { name: resourceCopy.mr.start }));
    await act(async () => vi.advanceTimersByTime(1000));
    expect(screen.getByRole("timer")).toHaveTextContent("0:59");
    await act(async () => vi.advanceTimersByTime(59_000));
    expect(screen.getByText(resourceCopy.mr.expired)).toBeVisible();
    expect(screen.getByText(resourceCopy.mr.score(0, 1))).toBeVisible();
  });

  it("redirects a configured but unauthenticated admin request before querying batches", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "sb_publishable_test_only");
    auth.getClaims.mockResolvedValue({ data: null, error: { message: "No session" } });
    await expect(AdminPage()).rejects.toThrow("Redirect to /admin/login");
    expect(auth.getClaims).toHaveBeenCalledOnce();
  });

  it("rejects authenticated users without the teacher claim", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "sb_publishable_test_only");
    auth.getClaims.mockResolvedValue({ data: { claims: { app_metadata: {}, user_metadata: { role: "teacher" } } }, error: null });
    await expect(AdminPage()).rejects.toThrow("Redirect to /admin/login");
  });

  it("falls back safely for both public routes and admin when Supabase is missing", async () => {
    render(<LanguageProvider>{await StudyMaterialPage()}{await OnlineTestPage()}{await AdminLoginPage()}</LanguageProvider>);
    expect(screen.getAllByText(resourceCopy.mr.unavailable)).toHaveLength(2);
    expect(screen.getByText("Configure Supabase to enable teacher sign-in.")).toBeVisible();
    await expect(AdminPage()).rejects.toThrow("Redirect to /admin/login");
    expect(auth.getClaims).not.toHaveBeenCalled();
  });
});
