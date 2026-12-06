// eslint-disable-next-line @typescript-eslint/no-require-imports -- Node loads this fixture through its CommonJS preload hook.
const fixture = require("./fixtures.json");

const originalFetch = globalThis.fetch;
const channelId = "UCPYJxHjRq0Y4LKk2juZKjkw";

function youtube(url) {
  switch (url.pathname.split("/").at(-1)) {
    case "channels":
      return Response.json({ items: [{ contentDetails: { relatedPlaylists: { uploads: "UUacademy" } } }] });
    case "playlistItems":
      return Response.json({ items: [{ id: "episode-one", contentDetails: { videoId: fixture.video.id }, snippet: { title: fixture.video.title, resourceId: { videoId: fixture.video.id } } }] });
    case "videos":
      return Response.json({ items: url.searchParams.get("id") === fixture.video.id ? [{
        id: fixture.video.id,
        snippet: { title: fixture.video.title, description: fixture.video.description, channelId, publishedAt: "2026-01-01T00:00:00Z" },
        status: { privacyStatus: "public", embeddable: true },
      }] : [] });
    case "playlists":
      return Response.json({ items: [{ id: "PLacademy", snippet: { title: "NMMS practice playlist" }, contentDetails: { itemCount: 1 } }] });
    default:
      return new Response(null, { status: 404 });
  }
}

async function supabase(url, input, init) {
  switch (url.pathname) {
    case "/rest/v1/study_materials":
      return Response.json(fixture.materials);
    case "/rest/v1/pyq_papers": {
      const paper = { id: "11111111-2222-4333-8444-555555555555", exam_class: "nmms", exam_year: 2025,
        paper_number: "Paper 1 (MAT / Marathi-Math)", title_en: "NMMS practice paper", title_mr: "NMMS सराव पेपर",
        duration_minutes: 90, total_marks: 90, question_pdf_url: null, answer_key_pdf_url: null, has_questions: true,
        questions_json: fixture.quiz.questions_json.questions };
      const archivePaper = { ...paper, id: "11111111-2222-4333-8444-555555555556", exam_year: 2024,
        has_questions: false, questions_json: [] };
      return Response.json(url.searchParams.has("id") ? paper : [paper, archivePaper]);
    }
    case "/rest/v1/quizzes":
      return Response.json([fixture.quiz]);
    case "/rest/v1/rpc/list_active_live_batches":
      return Response.json([fixture.batch]);
    case "/rest/v1/rpc/register_live_batch_lead": {
      const body = init?.body ?? (input instanceof Request ? await input.text() : "{}");
      const submitted = JSON.parse(String(body));
      const expected = {
        p_batch_id: fixture.batch.id, p_student_name: "Test Student", p_student_standard: 8,
        p_district: "Latur", p_parent_whatsapp: "+919123456789",
      };
      const matches = Object.entries(expected).every(([field, value]) => submitted[field] === value);
      return matches ? Response.json(fixture.batch.batch_name)
        : Response.json({ code: "TEST_PAYLOAD", message: "Unexpected enrollment fields" }, { status: 400 });
    }
    default:
      return Response.json({ code: "TEST_ROUTE", message: "Unexpected Supabase route" }, { status: 404 });
  }
}

globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname === "www.googleapis.com" && url.pathname.startsWith("/youtube/v3/")) return youtube(url);
  if (url.origin === "https://supabase.example.test") return supabase(url, input, init);
  return originalFetch(input, init);
};
