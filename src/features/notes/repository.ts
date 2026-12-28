import type { Db } from "@/shared/lib/db";
import type { Note, NoteInput } from "./schema";

type Row = NoteInput & { id: number; created_at: Date | string };
const COLUMNS = "id, name, message, paper, hand, stamp, created_at";

const toNote = ({ created_at, ...row }: Row): Note => ({ ...row, createdAt: new Date(created_at).toISOString() });

export async function insertNote(db: Db, n: NoteInput): Promise<Note> {
  const [row] = await db.query<Row>(
    `insert into notes (name, message, paper, hand, stamp) values ($1, $2, $3, $4, $5) returning ${COLUMNS}`,
    [n.name, n.message, n.paper, n.hand, n.stamp],
  );
  return toNote(row);
}

export async function selectNotes(db: Db, beforeId: number, limit: number): Promise<Note[]> {
  const rows = await db.query<Row>(`select ${COLUMNS} from notes where pin is null and id < $1 order by id desc limit $2`, [beforeId, limit]);
  return rows.map(toNote);
}

export async function selectPinned(db: Db): Promise<Note[]> {
  return (await db.query<Row>(`select ${COLUMNS} from notes where pin is not null order by pin, id`)).map(toNote);
}

/** Troca todas as fixadas num comando só. Ids que já não existem são ignorados. */
export async function replacePins(db: Db, ids: number[]): Promise<void> {
  await db.query(
    `update notes set pin = array_position(list.ids, notes.id)
     from (select string_to_array($1, ',')::int[] as ids) list
     where notes.pin is not null or notes.id = any(list.ids)`,
    [ids.join(",")],
  );
}

export async function countNotes(db: Db): Promise<number> {
  const [row] = await db.query<{ total: number }>("select count(*)::int as total from notes");
  return row.total;
}

export async function removeNote(db: Db, id: number): Promise<boolean> {
  return (await db.query("delete from notes where id = $1 returning id", [id])).length > 0;
}
