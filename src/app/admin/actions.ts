"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isExamCategory, isQuizContent, MAX_QUESTIONS, PDF_LIMIT_BYTES } from "@/data/academy-resources";
import { PDF_BUCKET } from "@/lib/supabase/config";
import { createAdminClient, requireTeacher } from "@/lib/supabase/server";

type ActionResult = { status: "idle" | "success" | "error"; message: string; messageMr?: string };

function feedback(status: "success" | "error", message: string, messageMr?: string): ActionResult {
  return messageMr ? { status, message, messageMr } : { status, message };
}

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function signIn(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  const client = await createAdminClient();
  if (!client) return feedback("error", "Supabase is not configured.");
  const email = text(form, "email");
  const password = form.get("password");
  if (!email || typeof password !== "string" || !password) return feedback("error", "Enter your email and password.");

  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.user) return feedback("error", "Unable to sign in with those details.");
  if (data.user.app_metadata.role !== "teacher") {
    await client.auth.signOut({ scope: "local" });
    return feedback("error", "This account does not have teacher access.");
  }
  redirect("/admin");
}

export async function signOut() {
  const client = await createAdminClient();
  if (client) await client.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function uploadPdf(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  const client = await requireTeacher();
  const title = text(form, "title");
  const subject = text(form, "subject");
  const exam = text(form, "exam");
  const file = form.get("pdf");
  if (!title || title.length > 160 || !subject || subject.length > 80 || !isExamCategory(exam)) {
    return feedback("error", "Enter a valid title, subject, and exam.");
  }
  if (!(file instanceof File) || file.size < 5 || file.size > PDF_LIMIT_BYTES) {
    return feedback("error", "Choose a PDF file up to 4 MB.");
  }
  const signature = await file.slice(0, 5).text();
  if (signature !== "%PDF-") return feedback("error", "The selected file is not a PDF.");

  const id = randomUUID();
  const object = `${id}.pdf`;
  const bucket = client.storage.from(PDF_BUCKET);
  const { error: uploadError } = await bucket.upload(object, file, { contentType: "application/pdf", upsert: false });
  if (uploadError) return feedback("error", "The PDF could not be uploaded.");

  const { data } = bucket.getPublicUrl(object, { download: `${title.replace(/[\\/:*?"<>|]/g, "-")}.pdf` });
  const { error } = await client.from("study_materials").insert({
    id, title, subject, exam_category: exam, file_url: data.publicUrl,
  });
  if (error) {
    const check = await client.from("study_materials").select("id").eq("id", id).maybeSingle();
    if (!check.data) {
      if (!check.error) {
        const cleanup = await bucket.remove([object]);
        if (cleanup.error) console.error("PDF upload cleanup failed:", object);
      }
      return feedback("error", "The study material record could not be saved.");
    }
  }

  revalidatePath("/study-material");
  return feedback("success", "PDF published in the Study Material Vault.");
}

export async function addQuiz(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  const client = await requireTeacher();
  const title = text(form, "title");
  const exam = text(form, "exam");
  const count = Number(text(form, "questionCount"));
  if (!title || title.length > 160 || !isExamCategory(exam) || !Number.isInteger(count) || count < 1 || count > MAX_QUESTIONS) {
    return feedback("error", "Enter a title, exam, and at least one question.");
  }

  const readBilingual = (field: string) => ({ mr: text(form, `${field}-mr`), en: text(form, `${field}-en`) });
  const questions = Array.from({ length: count }, (_, index) => ({
    prompt: readBilingual(`prompt-${index}`),
    options: Array.from({ length: 4 }, (_, option) => readBilingual(`option-${index}-${option}`)),
    correct_index: Number(text(form, `correct-${index}`) || Number.NaN),
    explanation: readBilingual(`explanation-${index}`),
  }));
  const content = { duration_minutes: Number(text(form, "minutes")), questions };
  if (!isQuizContent(content)) {
    return feedback("error", "Check the time limit and complete both languages, all four options, the correct option, and the explanation for each question.");
  }

  const { error } = await client.from("quizzes").insert({ title, exam_category: exam, questions_json: content });
  if (error) return feedback("error", "The quiz could not be saved.");
  revalidatePath("/online-test");
  return feedback("success", "Quiz published to Online Practice Tests.");
}

export async function saveBatch(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  const client = await requireTeacher();
  const id = text(form, "id");
  const batchName = text(form, "batchName");
  const targetExam = text(form, "exam");
  const timing = text(form, "timing");
  const zoomInfo = text(form, "zoom");
  const syllabusMr = text(form, "syllabusMr");
  const syllabusEn = text(form, "syllabusEn");
  const fee = text(form, "fee");
  if (
    !batchName || batchName.length > 160 || !isExamCategory(targetExam) ||
    !timing || timing.length > 160 || zoomInfo.length > 1000 || !syllabusMr || syllabusMr.length > 2000 || !syllabusEn || syllabusEn.length > 2000 || !/^\d{1,8}(?:\.\d{1,2})?$/.test(fee) ||
    (id && !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id))
  ) {
    return feedback("error", "Check the batch name, exam, timing, fee, and both syllabus fields.");
  }

  const values = {
    batch_name: batchName, target_exam: targetExam, timing, zoom_info: zoomInfo,
    fee: Number(fee), is_active: form.get("active") === "on", syllabus_mr: syllabusMr, syllabus_en: syllabusEn,
  };
  const batches = client.from("live_batches");
  const result = id
    ? await batches.update(values).eq("id", id).select("id").single()
    : await batches.insert(values).select("id").single();
  if (result.error) return feedback("error", "The batch could not be saved.");

  revalidatePath("/admin");
  revalidatePath("/live-classes");
  return feedback("success", id ? "Batch updated." : "Batch created.");
}
export async function attachPaperPdfs(_previous: ActionResult, form: FormData): Promise<ActionResult> {
  const client = await requireTeacher();
  const id = text(form, "paperId");
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) {
    return feedback("error", "Select a question paper.", "एक प्रश्नपत्रिका निवडा.");
  }

  const slots = ["question_pdf_url", "answer_key_pdf_url"] as const;
  const files = slots.flatMap((slot) => {
    const file = form.get(slot);
    return file instanceof File && file.name ? [{ slot, file }] : [];
  });
  if (!files.length || files.reduce((bytes, { file }) => bytes + file.size, 0) > PDF_LIMIT_BYTES) {
    return feedback("error", "Choose one or two PDFs with a combined size of up to 4 MB.", "एकूण ४ MB पर्यंत एक किंवा दोन PDF निवडा.");
  }
  for (const { file } of files) {
    if (await file.slice(0, 5).text() !== "%PDF-") return feedback("error", "Each file must be a PDF.", "प्रत्येक फाइल PDF असावी.");
  }

  const { data: paper } = await client.from("pyq_papers").select("id").eq("id", id).maybeSingle();
  if (!paper) return feedback("error", "This paper is unavailable.", "ही प्रश्नपत्रिका उपलब्ध नाही.");

  const bucket = client.storage.from(PDF_BUCKET);
  const uploads: { slot: typeof slots[number]; path: string; url: string }[] = [];
  for (const { slot, file } of files) {
    const path = `pyq/${id}/${randomUUID()}.pdf`;
    const { error } = await bucket.upload(path, file, { contentType: "application/pdf", upsert: false });
    if (error) {
      if (uploads.length) await bucket.remove(uploads.map((upload) => upload.path));
      return feedback("error", "Could not upload the PDFs.", "PDF अपलोड करता आले नाहीत.");
    }
    const filename = slot === "question_pdf_url" ? "Question_Paper.pdf" : "Answer_Key.pdf";
    const { data } = bucket.getPublicUrl(path, { download: filename });
    uploads.push({ slot, path, url: data.publicUrl });
  }

  const changes = Object.fromEntries(uploads.map(({ slot, url }) => [slot, url]));
  const { error } = await client.from("pyq_papers").update(changes).eq("id", id).select("id").single();
  if (error) {
    const check = await client.from("pyq_papers").select("question_pdf_url,answer_key_pdf_url").eq("id", id).maybeSingle();
    if (check.error) return feedback("error", "Could not verify the PDF attachments. Refresh and check before retrying.", "PDF जोडले का ते तपासता आले नाही. पुन्हा प्रयत्न करण्यापूर्वी पान रीफ्रेश करा.");
    const unused = uploads.filter(({ slot, url }) => check.data?.[slot] !== url);
    if (unused.length) {
      await bucket.remove(unused.map(({ path }) => path));
      return feedback("error", "Could not attach the PDFs to the paper.", "प्रश्नपत्रिकेला PDF जोडता आले नाहीत.");
    }
  }
  revalidatePath("/online-test");
  revalidatePath(`/pyq/${id}/solve`);
  return feedback("success", "The PDF attachments were saved.", "PDF जतन झाले.");
}
