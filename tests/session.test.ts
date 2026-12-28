import { expect, it } from "vitest";
import { SESSION_SECONDS, checkPassword, signSession, verifySession } from "@/features/admin/session";

const secret = "s".repeat(32);
const now = Date.UTC(2026, 11, 31);
const token = signSession(secret, "senha", now);

it("aceita a sessão assinada", () => expect(verifySession(token, secret, "senha", now)).toBe(true));
it("recusa sessão vencida", () =>
  expect(verifySession(token, secret, "senha", now + SESSION_SECONDS * 1000 + 1)).toBe(false));
it("recusa vencimento adulterado", () => {
  const [expires, signature] = token.split(".");
  expect(verifySession(`${Number(expires) + 999}.${signature}`, secret, "senha", now)).toBe(false);
});
it("recusa após trocar a senha", () => expect(verifySession(token, secret, "nova", now)).toBe(false));
it.each([undefined, "", ".", "abc", "123.", "123.@@"])("recusa %o", (bad) =>
  expect(verifySession(bad, secret, "senha", now)).toBe(false));
it("compara senhas de tamanhos diferentes", () => {
  expect(checkPassword("senha", "senha", secret)).toBe(true);
  expect(checkPassword("senh", "senha", secret)).toBe(false);
});
