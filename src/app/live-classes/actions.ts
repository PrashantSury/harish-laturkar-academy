"use server";

import { ACADEMY_WHATSAPP_NUMBER, getWhatsAppUrl } from "@/data/content";
import { getStudentStandard, normalizeParentWhatsApp, type EnrollmentResult } from "@/data/live-classes";
import { liveCopy } from "@/data/live-copy";
import { createPublicClient } from "@/lib/supabase/server";

export async function enrollInBatch(_previous: EnrollmentResult, form: FormData): Promise<EnrollmentResult> {
  const read = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const batchId = read("batch");
  const studentName = read("studentName").normalize("NFC").replace(/\s+/gu, " ");
  const standard = getStudentStandard(read("standard"));
  const district = read("district").normalize("NFC").replace(/\s+/gu, " ");
  const parent = normalizeParentWhatsApp(read("parentWhatsApp"));
  const lang = read("lang") === "en" ? "en" : "mr";

  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(batchId) ||
      studentName.length < 2 || studentName.length > 100 ||
      district.length < 2 || district.length > 80 || !standard || !parent || read("website")) {
    return { status: "invalid" };
  }

  const client = createPublicClient();
  if (!client) return { status: "unavailable" };

  const { data: batchName, error } = await client.rpc("register_live_batch_lead", {
    p_batch_id: batchId,
    p_student_name: studentName,
    p_student_standard: standard,
    p_district: district,
    p_parent_whatsapp: parent,
  });
  if (error) {
    console.error("Live batch enrollment failed:", error.code);
    return { status: "unavailable" };
  }
  if (typeof batchName !== "string" || !batchName) return { status: "closed" };

  return {
    status: "saved",
    whatsappUrl: getWhatsAppUrl(liveCopy[lang].confirm(batchName, standard), ACADEMY_WHATSAPP_NUMBER),
  };
}