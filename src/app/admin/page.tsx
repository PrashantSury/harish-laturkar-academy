import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { BatchEditor, PdfUploadForm, PyqUploadForm, QuizEditor } from "@/components/admin/AdminForms";
import { isExamCategory, type LiveBatch } from "@/data/academy-resources";
import { requireTeacher } from "@/lib/supabase/server";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Teacher Dashboard | Harish Laturkar Academy", robots: { index: false } };

function TaskCard({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <details name="teacher-task" className="group/task min-w-0 rounded-xl border border-line bg-card open:col-span-full open:border-line-strong">
      <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 hover:bg-tint [&::-webkit-details-marker]:hidden">
        <span className="grid gap-1">
          <span className="font-semibold text-foreground">{title}</span>
          <span className="text-sm text-muted group-open/task:hidden">Open form</span>
          <span className="hidden text-sm text-muted group-open/task:block">Close form</span>
        </span>
        <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-muted group-open/task:rotate-180" />
      </summary>
      <div className="border-t border-line p-4 sm:p-6">{children}</div>
    </details>
  );
}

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
      <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <TaskCard title="Upload study material">
          <PdfUploadForm />
        </TaskCard>
        <TaskCard title="Manage live batches">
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
        </TaskCard>
        <TaskCard title="Create a practice quiz">
          <QuizEditor />
        </TaskCard>
        <TaskCard title={<>PYQ PDFs / <span lang="mr">मागील प्रश्नपत्रिका</span></>}>
          <PyqUploadForm papers={papers ?? []} />
        </TaskCard>
      </div>
    </div>
  );
}
