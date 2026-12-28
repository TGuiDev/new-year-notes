import "server-only";
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { env } from "@/shared/config/env";

export interface Db {
  query<T>(sql: string, params?: (string | number)[]): Promise<T[]>;
}

/** Todas as migrations são idempotentes, então aplicar de novo é seguro. */
async function applyMigrations(run: (sql: string) => Promise<unknown>) {
  const dir = path.join(process.cwd(), "supabase/migrations");
  for (const file of (await readdir(dir)).sort()) await run(await readFile(path.join(dir, file), "utf8"));
}

/** Postgres embutido, para desenvolvimento e testes. Aplica as migrations sozinho. */
export async function openLocalDb(dataDir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (dataDir) await mkdir(dataDir, { recursive: true });
  const pg = new PGlite(dataDir);
  await applyMigrations((sql) => pg.exec(sql));
  return { query: async <T>(sql: string, params: (string | number)[] = []) => (await pg.query<T>(sql, params)).rows };
}

/** SSL é o padrão fora de localhost. Um `?sslmode=` no endereço tem a palavra final. */
export function sslOptions(url: string): { ssl?: "require" | false } {
  const { hostname, searchParams } = new URL(url);
  if (searchParams.has("sslmode")) return {};
  return { ssl: ["localhost", "127.0.0.1"].includes(hostname) ? false : "require" };
}

async function openPostgres(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  // prepare: false é exigido pelo pooler de transações do Supabase.
  const sql = postgres(url, { prepare: false, max: 5, connect_timeout: 10, onnotice: () => {}, ...sslOptions(url) });
  // Ligado na imagem Docker. Se o banco ainda não subiu, a próxima requisição tenta de novo.
  if (process.env.MIGRATE_ON_START === "1") {
    try {
      await applyMigrations((text) => sql.unsafe(text));
    } catch (error) {
      await sql.end({ timeout: 1 });
      throw error;
    }
  }
  return {
    query: async <T>(text: string, params: (string | number)[] = []) =>
      [...(await sql.unsafe(text, params))] as unknown as T[],
  };
}

// Em globalThis para sobreviver ao hot reload.
const store = globalThis as typeof globalThis & { __muralDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!store.__muralDb) {
    const url = env().DATABASE_URL;
    const opening = url.startsWith("pglite://")
      ? openLocalDb(path.resolve(url.slice("pglite://".length)))
      : openPostgres(url);
    store.__muralDb = opening;
    opening.catch(() => (store.__muralDb = undefined));
  }
  return store.__muralDb;
}
