import { connection } from "next/server";
import { listNotes } from "@/features/notes/service";
import type { NotePage } from "@/features/notes/schema";
import { Mural } from "@/features/notes/components/mural";
import { getDb } from "@/shared/lib/db";

export default async function Home() {
  await connection();
  let initial: NotePage | null = null;
  try {
    initial = await listNotes(await getDb());
  } catch (error) {
    console.error(JSON.stringify({ level: "error", at: new Date().toISOString(), path: "/", message: String(error) }));
  }
  return <Mural initial={initial} />;
}
