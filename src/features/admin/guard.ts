import "server-only";
import { cookies } from "next/headers";
import { env } from "@/shared/config/env";
import { HttpError } from "@/shared/lib/http";
import { SESSION_COOKIE, verifySession } from "./session";

export async function isAdmin(): Promise<boolean> {
  const { SESSION_SECRET, ADMIN_PASSWORD } = env();
  return verifySession((await cookies()).get(SESSION_COOKIE)?.value, SESSION_SECRET, ADMIN_PASSWORD);
}

export async function assertAdmin() {
  if (!(await isAdmin())) throw new HttpError(401, "sessao", "Entre com a senha para continuar.");
}
