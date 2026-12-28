import type { Db } from "@/shared/lib/db";
import { HttpError } from "@/shared/lib/http";
import { allowAttempt } from "@/shared/lib/rate-limit";
import { countNotes, insertNote, removeNote, replacePins, selectNotes, selectPinned } from "./repository";
import { noteInput, pinsInput, type Note, type NotePage } from "./schema";

const MAX_ID = 2_147_483_647;
export const PAGE_SIZE = 48;
/** Folgado de propósito: numa festa, todos dividem o mesmo Wi-Fi. */
export const NOTES_PER_WINDOW = 10;
const WINDOW_MINUTES = 10;

export async function createNote(db: Db, input: unknown, ipHash: string): Promise<Note> {
  const parsed = noteInput.safeParse(input);
  if (!parsed.success) {
    const fields = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]).reverse());
    throw new HttpError(400, "validacao", "Confira os campos destacados.", fields);
  }
  const allowed = await allowAttempt(db, { kind: "note", ipHash, limit: NOTES_PER_WINDOW, windowMinutes: WINDOW_MINUTES });
  if (!allowed) {
    throw new HttpError(429, "limite", "Muitas mensagens saíram desta conexão. Espere 10 minutos e tente de novo.");
  }
  return insertNote(db, parsed.data);
}

export async function listNotes(db: Db, cursor?: string | null): Promise<NotePage> {
  const before = /^\d{1,10}$/.test(cursor ?? "") ? Math.min(Number(cursor), MAX_ID) : MAX_ID;
  const [pinned, rows, total] = await Promise.all([selectPinned(db), selectNotes(db, before, PAGE_SIZE + 1), countNotes(db)]);
  const notes = rows.slice(0, PAGE_SIZE);
  return { pinned, notes, total, nextCursor: rows.length > PAGE_SIZE ? notes[notes.length - 1].id : null };
}

export async function deleteNote(db: Db, id: string): Promise<void> {
  const valid = /^\d{1,10}$/.test(id) && Number(id) <= MAX_ID;
  if (!valid || !(await removeNote(db, Number(id)))) {
    throw new HttpError(404, "nao_encontrada", "Essa mensagem já não está no mural.");
  }
}

export async function setPins(db: Db, input: unknown): Promise<void> {
  const parsed = pinsInput.safeParse(input);
  if (!parsed.success) throw new HttpError(400, "validacao", parsed.error.issues[0].message);
  await replacePins(db, parsed.data.ids);
}
