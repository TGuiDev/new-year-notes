import type { Db } from "./db";

/** Registra uma tentativa e diz se ela ainda cabe no limite da janela. */
export async function allowAttempt(
  db: Db,
  { kind, ipHash, limit, windowMinutes }: { kind: string; ipHash: string; limit: number; windowMinutes: number },
): Promise<boolean> {
  await db.query("delete from attempts where created_at < now() - interval '1 day'");
  await db.query("insert into attempts (kind, ip_hash) values ($1, $2)", [kind, ipHash]);
  const [row] = await db.query<{ total: number }>(
    `select count(*)::int as total from attempts
     where kind = $1 and ip_hash = $2 and created_at > now() - make_interval(mins => $3::int)`,
    [kind, ipHash, windowMinutes],
  );
  return row.total <= limit;
}
