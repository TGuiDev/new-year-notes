import { assertAdmin } from "@/features/admin/guard";
import { listAllNotes } from "@/features/notes/service";
import { getDb } from "@/shared/lib/db";
import { handle, ok } from "@/shared/lib/http";

/** Como /api/notes, mas com as ocultas. */
export const GET = handle(async (request) => {
  await assertAdmin();
  const cursor = new URL(request.url).searchParams.get("cursor");
  return ok(await listAllNotes(await getDb(), cursor), { headers: { "Cache-Control": "no-store" } });
});
