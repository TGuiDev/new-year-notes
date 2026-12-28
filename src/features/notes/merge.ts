import type { Note, NotePage } from "./schema";

/** Troca o trecho coberto pela primeira página e mantém as mais antigas já carregadas. */
export function mergeLatest(current: Note[], latest: NotePage): Note[] {
  if (latest.nextCursor === null) return latest.notes;
  const pinned = new Set(latest.pinned.map((n) => n.id));
  const oldest = latest.notes[latest.notes.length - 1].id;
  return [...latest.notes, ...current.filter((n) => n.id < oldest && !pinned.has(n.id))];
}
