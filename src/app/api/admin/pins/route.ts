import { assertAdmin } from "@/features/admin/guard";
import { setPins } from "@/features/notes/service";
import { getDb } from "@/shared/lib/db";
import { assertSameOrigin, handle, ok, readJson } from "@/shared/lib/http";

/** Recebe a lista completa de fixadas, na ordem do mural. */
export const PUT = handle(async (request) => {
  assertSameOrigin(request);
  await assertAdmin();
  await setPins(await getDb(), await readJson(request));
  return ok(null);
});
