import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TeacherLoginForm } from "@/components/admin/AdminForms";
import { createAdminClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Teacher Sign-In | Harish Laturkar Academy", robots: { index: false } };

export default async function AdminLoginPage() {
  const client = await createAdminClient();
  if (client) {
    const { data, error } = await client.auth.getClaims();
    if (!error && data?.claims.app_metadata?.role === "teacher") redirect("/admin");
  }

  return (
    <div className="shell py-12">
      <section className="mx-auto max-w-md rounded-xl border border-orange-50/15 bg-white/[0.025] p-6">
        <h1 className="mb-5 text-3xl font-semibold">Teacher sign-in</h1>
        {client ? <TeacherLoginForm /> : <p role="status" className="text-neutral-300">Configure Supabase to enable teacher sign-in.</p>}
      </section>
    </div>
  );
}