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
  const rows = await db.query<Row>(`select ${COLUMNS} from notes where id < $1 order by id desc limit $2`, [beforeId, limit]);
  return rows.map(toNote);
}

export async function countNotes(db: Db): Promise<number> {
  const [row] = await db.query<{ total: number }>("select count(*)::int as total from notes");
  return row.total;
}

export async function removeNote(db: Db, id: number): Promise<boolean> {
  return (await db.query("delete from notes where id = $1 returning id", [id])).length > 0;
}
