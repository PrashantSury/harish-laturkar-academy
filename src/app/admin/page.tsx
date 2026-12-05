import type { Metadata } from "next";
import { BatchEditor, PdfUploadForm, PyqUploadForm, QuizEditor } from "@/components/admin/AdminForms";
import { isExamCategory, type LiveBatch } from "@/data/academy-resources";
import { requireTeacher } from "@/lib/supabase/server";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Teacher Dashboard | Harish Laturkar Academy", robots: { index: false } };

const panel = "rounded-xl border border-line bg-card p-5 sm:p-6";

export default async function AdminPage() {
  const client = await requireTeacher();
  const { data, error } = await client.from("live_batches")
    .select("id,batch_name,target_exam,timing,zoom_info,fee,is_active,syllabus_mr,syllabus_en").order("batch_name").order("id");
  const batches: LiveBatch[] = (data ?? []).filter((batch) => isExamCategory(batch.target_exam));

  const { data: papers } = await client.from("pyq_papers").select("id,title_en,title_mr").order("exam_year", { ascending: false }).order("title_en");

  return (
    <div className="shell py-9 sm:py-12">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-semibold">Teacher dashboard</h1>
        <form action={signOut}><button type="submit" className="button button-outline">Sign out</button></form>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.25fr]">
        <div className="grid gap-5">
          <section aria-labelledby="upload-pdf" className={panel}>
            <h2 id="upload-pdf" className="mb-4 text-2xl font-medium">Upload study material</h2>
            <PdfUploadForm />
          </section>
          <details className={panel}>
            <summary className="cursor-pointer text-2xl font-medium">PYQ PDFs / मागील प्रश्नपत्रिका</summary>
            <div className="mt-4"><PyqUploadForm papers={papers ?? []} /></div>
          </details>
          <section aria-labelledby="live-batches-admin" className={panel}>
            <h2 id="live-batches-admin" className="mb-4 text-2xl font-medium">Manage live batches</h2>
            {error && <p role="alert" className="mb-4 text-sm text-error">Live batches could not be loaded.</p>}
            {batches.map((batch) => (
              <details key={batch.id} className="mb-3 rounded-lg border border-line p-3">
                <summary className="cursor-pointer font-semibold">{batch.batch_name} · {batch.is_active ? "Active" : "Inactive"}</summary>
                <div className="mt-4"><BatchEditor batch={batch} /></div>
              </details>
            ))}
            <details className="rounded-lg border border-line p-3" open={!batches.length}>
              <summary className="cursor-pointer font-semibold">Add a batch</summary>
              <div className="mt-4"><BatchEditor /></div>
            </details>
          </section>
        </div>
        <section aria-labelledby="add-quiz" className={panel}>
          <h2 id="add-quiz" className="mb-4 text-2xl font-medium">Create a practice quiz</h2>
          <QuizEditor />
        </section>
      </div>
    </div>
  );
}