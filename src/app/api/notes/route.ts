import { createNote, listNotes } from "@/features/notes/service";
import { getDb } from "@/shared/lib/db";
import { assertSameOrigin, handle, ipHash, ok, readJson } from "@/shared/lib/http";

export const GET = handle(async (request) => {
  const cursor = new URL(request.url).searchParams.get("cursor");
  return ok(await listNotes(await getDb(), cursor), { headers: { "Cache-Control": "no-store" } });
});

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const body = await readJson(request);
  // Campo-isca: pessoas não o veem. O robô recebe sucesso e desiste.
  if (body && typeof body === "object" && "site" in body && body.site) return ok(null, { status: 201 });
  return ok(await createNote(await getDb(), body, ipHash(request)), { status: 201 });
});
