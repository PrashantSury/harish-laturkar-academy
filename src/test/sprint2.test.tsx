import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LecturesPage from "@/app/lectures/page";
import LectureLibrary from "@/components/LectureLibrary";
import { LanguageProvider } from "@/context/LanguageContext";
import { lectureCopy } from "@/data/lecture-copy";
import { classifyLecture } from "@/data/lectures";
import { getLatestLectures, getLecture, getLecturePlaylists } from "@/lib/youtube";

const channelId = "UCPYJxHjRq0Y4LKk2juZKjkw";
const latest = "aaaaaaaaaaa";
const older = "bbbbbbbbbbb";
const excluded = "ccccccccccc";
const video = (id: string, title: string, publishedAt: string, embeddable = true) => ({
  id, snippet: { title, description: "", publishedAt, channelId },
  status: { privacyStatus: "public", embeddable },
});

function mockYouTube(payloads: Record<string, unknown>) {
  const fetchMock = vi.fn(async (url: URL) => Response.json(payloads[url.pathname.split("/").at(-1)!]));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("Sprint 2: lecture catalog", () => {
  beforeEach(() => vi.stubEnv("YOUTUBE_API_KEY", "test-only-youtube-key"));

  it.each([
    ["NMMS गणित", "", ["nmms"], ["math"]],
    ["इयत्ता ७ वी शिष्यवृत्ती", "Mental Ability Test", ["seventh"], ["mat"]],
    ["4th Scholarship Science", "", ["fourth"], ["science"]],
    ["इयत्ता ४ थी बुध्दिमत्ता", "", ["fourth"], ["mat"]],
    ["Format and mathematics", "", [], ["math"]],
  ])("classifies %s using English and Marathi keywords", (title, description, exams, subjects) => {
    expect(classifyLecture(title, description)).toEqual({ exams, subjects });
  });

  it("deduplicates uploads, filters unembeddable videos, sorts, and configures ISR", async () => {
    const fetchMock = mockYouTube({
      channels: { items: [{ contentDetails: { relatedPlaylists: { uploads: "UUuploads" } } }] },
      playlistItems: { items: [older, latest, latest, excluded].map((videoId) => ({ contentDetails: { videoId } })) },
      videos: { items: [
        video(older, "4th Scholarship Science", "2025-01-01"),
        video(latest, "NMMS गणित", "2026-01-01"),
        video(excluded, "Unavailable", "2026-02-01", false),
      ] },
    });
    await expect(getLatestLectures()).resolves.toMatchObject([{ id: latest, exams: ["nmms"] }, { id: older, subjects: ["science"] }]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[2][0].searchParams.get("id")).toBe([older, latest, excluded].join(","));
    expect(fetchMock).toHaveBeenLastCalledWith(expect.any(URL), expect.objectContaining({ next: { revalidate: 3600 } }));
  });

  it("follows playlist pagination and rejects invalid watch IDs locally", async () => {
    const payload = (id: string) => ({ id, snippet: { title: id }, contentDetails: { itemCount: 5 } });
    const fetchMock = vi.fn(async (url: URL) => Response.json(url.searchParams.has("pageToken")
      ? { items: [payload("PLsecond")] } : { items: [payload("PLfirst")], nextPageToken: "next" }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(getLecturePlaylists()).resolves.toMatchObject([{ id: "PLfirst" }, { id: "PLsecond" }]);
    await expect(getLecture("bad/id")).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("renders empty results with valid but empty YouTube payloads", async () => {
    mockYouTube({
      channels: { items: [{ contentDetails: { relatedPlaylists: { uploads: "UUuploads" } } }] },
      playlistItems: {}, playlists: {},
    });
    render(<LanguageProvider>{await LecturesPage()}</LanguageProvider>);
    expect(screen.getByText(lectureCopy.mr.noResults)).toBeVisible();
  });

  it("renders a channel fallback without a key and never calls YouTube", async () => {
    vi.stubEnv("YOUTUBE_API_KEY", undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<LanguageProvider>{await LecturesPage()}</LanguageProvider>);
    expect(within(screen.getByRole("status")).getByRole("link", { name: lectureCopy.mr.channel })).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows an error state for failed uploads while preserving playlists", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async (url: URL) => url.pathname.endsWith("/playlists")
      ? Response.json({ items: [{ id: "PLsample", snippet: { title: "Exam playlist" }, contentDetails: { itemCount: 3 } }] })
      : new Response("", { status: 403 })));
    render(<LanguageProvider>{await LecturesPage()}</LanguageProvider>);
    expect(screen.getByText(lectureCopy.mr.unavailable)).toBeVisible();
    expect(screen.getByRole("link", { name: /Exam playlist/ })).toBeVisible();
  });

  it("combines exam, subject and search filters and resets an empty selection", async () => {
    render(<LanguageProvider><LectureLibrary playlists={[]} lectures={[
      { id: latest, title: "NMMS fractions", description: "गणित", publishedAt: "2026", exams: ["nmms"], subjects: ["math"] },
      { id: older, title: "Class 4 science", description: "", publishedAt: "2025", exams: ["fourth"], subjects: ["science"] },
    ]} /></LanguageProvider>);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: lectureCopy.mr.exams.nmms }));
    await user.click(screen.getByRole("button", { name: lectureCopy.mr.subjects.math }));
    await user.type(screen.getByRole("searchbox"), "SCIENCE");
    expect(screen.getByText(lectureCopy.mr.noResults)).toBeVisible();
    await user.click(screen.getByRole("button", { name: lectureCopy.mr.reset }));
    expect(screen.getByText("NMMS fractions")).toBeVisible();
    expect(screen.getByText("Class 4 science")).toBeVisible();
  });
});
