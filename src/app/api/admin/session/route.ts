import { cookies } from "next/headers";
import { z } from "zod";
import { SESSION_COOKIE, SESSION_SECONDS, checkPassword, signSession } from "@/features/admin/session";
import { env } from "@/shared/config/env";
import { getDb } from "@/shared/lib/db";
import { HttpError, assertSameOrigin, handle, ipHash, ok, readJson } from "@/shared/lib/http";
import { allowAttempt } from "@/shared/lib/rate-limit";

const credentials = z.object({ password: z.string().min(1).max(200) });

export const POST = handle(async (request) => {
  assertSameOrigin(request);
  const { ADMIN_PASSWORD, SESSION_SECRET } = env();
  const parsed = credentials.safeParse(await readJson(request));
  const allowed = await allowAttempt(await getDb(), { kind: "login", ipHash: ipHash(request), limit: 5, windowMinutes: 15 });
  if (!allowed) throw new HttpError(429, "limite", "Muitas tentativas. Espere 15 minutos e tente de novo.");
  if (!parsed.success || !checkPassword(parsed.data.password, ADMIN_PASSWORD, SESSION_SECRET)) {
    console.warn(JSON.stringify({ level: "warn", at: new Date().toISOString(), event: "login_recusado" }));
    throw new HttpError(401, "senha", "Senha incorreta.");
  }
  (await cookies()).set(SESSION_COOKIE, signSession(SESSION_SECRET, ADMIN_PASSWORD), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return ok(null);
});

export const DELETE = handle(async (request) => {
  assertSameOrigin(request);
  (await cookies()).delete(SESSION_COOKIE);
  return ok(null);
});
