import type { Db } from "@/shared/lib/db";
import { HttpError } from "@/shared/lib/http";
import { allowAttempt } from "@/shared/lib/rate-limit";
import { countNotes, insertNote, removeNote, replacePins, selectNotes, selectPinned, updateHidden } from "./repository";
import { hiddenInput, noteInput, pinsInput, type Note, type NotePage } from "./schema";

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

async function readPage(db: Db, cursor: string | null | undefined, withHidden: boolean): Promise<NotePage> {
  const before = /^\d{1,10}$/.test(cursor ?? "") ? Math.min(Number(cursor), MAX_ID) : MAX_ID;
  const [pinned, rows, total] = await Promise.all([selectPinned(db), selectNotes(db, before, PAGE_SIZE + 1, withHidden), countNotes(db)]);
  const notes = rows.slice(0, PAGE_SIZE);
  return { pinned, notes, total, nextCursor: rows.length > PAGE_SIZE ? notes[notes.length - 1].id : null };
}

/** O que qualquer visitante pode ver. */
export const listNotes = (db: Db, cursor?: string | null) => readPage(db, cursor, false);

/** Inclui as ocultas. Use só depois de conferir a sessão de admin. */
export const listAllNotes = (db: Db, cursor?: string | null) => readPage(db, cursor, true);

const notFound = () => new HttpError(404, "nao_encontrada", "Essa mensagem não existe mais.");

function parseId(id: string): number {
  if (!/^\d{1,10}$/.test(id) || Number(id) > MAX_ID) throw notFound();
  return Number(id);
}

export async function deleteNote(db: Db, id: string): Promise<void> {
  if (!(await removeNote(db, parseId(id)))) throw notFound();
}

export async function setHidden(db: Db, id: string, input: unknown): Promise<void> {
  const parsed = hiddenInput.safeParse(input);
  if (!parsed.success) throw new HttpError(400, "validacao", "Diga se a mensagem fica oculta ou não.");
  if (!(await updateHidden(db, parseId(id), parsed.data.hidden))) throw notFound();
}

export async function setPins(db: Db, input: unknown): Promise<void> {
  const parsed = pinsInput.safeParse(input);
  if (!parsed.success) throw new HttpError(400, "validacao", parsed.error.issues[0].message);
  await replacePins(db, parsed.data.ids);
}
