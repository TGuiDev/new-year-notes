import type { Metadata } from "next";
import { AdminLogin } from "@/features/admin/components/admin-login";
import { AdminNotes } from "@/features/admin/components/admin-notes";
import { isAdmin } from "@/features/admin/guard";
import { listAllNotes } from "@/features/notes/service";
import { getDb } from "@/shared/lib/db";

export const metadata: Metadata = { title: "Cuidar do mural", robots: { index: false } };

export default async function AdminPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-8 px-5 py-12">
      {(await isAdmin()) ? <AdminNotes initial={await listAllNotes(await getDb())} /> : <AdminLogin />}
    </main>
  );
}
