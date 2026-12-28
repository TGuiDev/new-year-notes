import { assertAdmin } from "@/features/admin/guard";
import { deleteNote } from "@/features/notes/service";
import { getDb } from "@/shared/lib/db";
import { assertSameOrigin, handle, ok } from "@/shared/lib/http";

export const DELETE = handle(async (request, { params }: { params: Promise<{ id: string }> }) => {
  assertSameOrigin(request);
  await assertAdmin();
  await deleteNote(await getDb(), (await params).id);
  return ok(null);
});
