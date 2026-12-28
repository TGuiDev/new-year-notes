import { assertAdmin } from "@/features/admin/guard";
import { deleteNote, setHidden } from "@/features/notes/service";
import { getDb } from "@/shared/lib/db";
import { assertSameOrigin, handle, ok, readJson } from "@/shared/lib/http";

type Context = { params: Promise<{ id: string }> };

/** Oculta ou volta a mostrar: `{ "hidden": true }`. */
export const PATCH = handle(async (request, { params }: Context) => {
  assertSameOrigin(request);
  await assertAdmin();
  await setHidden(await getDb(), (await params).id, await readJson(request));
  return ok(null);
});

export const DELETE = handle(async (request, { params }: Context) => {
  assertSameOrigin(request);
  await assertAdmin();
  await deleteNote(await getDb(), (await params).id);
  return ok(null);
});
