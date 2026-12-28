import "server-only";
import { z } from "zod";

const isProduction = process.env.NODE_ENV === "production";

/** Valores só de desenvolvimento; em produção as três variáveis são obrigatórias. */
const devDefaults = {
  DATABASE_URL: "pglite://.data/mural",
  ADMIN_PASSWORD: "virada-local",
  SESSION_SECRET: "segredo-apenas-para-desenvolvimento-local",
};

const schema = z.object({
  DATABASE_URL: z.string().regex(/^(postgres(ql)?|pglite):\/\//, "deve começar com postgres://"),
  ADMIN_PASSWORD: z.string().min(12, "use pelo menos 12 caracteres"),
  SESSION_SECRET: z.string().min(32, "use pelo menos 32 caracteres"),
});

let cached: z.infer<typeof schema> | undefined;

export function env() {
  if (cached) return cached;
  const provided = Object.fromEntries(
    Object.keys(devDefaults).flatMap((key) => (process.env[key] ? [[key, process.env[key]]] : [])),
  );
  const parsed = schema.safeParse(isProduction ? provided : { ...devDefaults, ...provided });
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Variáveis de ambiente inválidas. ${problems}`);
  }
  return (cached = parsed.data);
}
