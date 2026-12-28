import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "mural_admin";
export const SESSION_SECONDS = 60 * 60 * 12;

const mac = (secret: string, value: string) => createHmac("sha256", secret).update(value).digest();

/** A senha entra na chave: trocá-la encerra as sessões abertas. */
const key = (secret: string, password: string) => mac(secret, `sessao:${password}`).toString("hex");

export function checkPassword(given: string, expected: string, secret: string): boolean {
  return timingSafeEqual(mac(secret, given), mac(secret, expected));
}

export function signSession(secret: string, password: string, now = Date.now()): string {
  const expires = String(Math.floor(now / 1000) + SESSION_SECONDS);
  return `${expires}.${mac(key(secret, password), expires).toString("base64url")}`;
}

export function verifySession(token: string | undefined, secret: string, password: string, now = Date.now()): boolean {
  const [expires, signature] = (token ?? "").split(".");
  if (!/^\d+$/.test(expires) || !signature) return false;
  const given = Buffer.from(signature, "base64url");
  const expected = mac(key(secret, password), expires);
  return given.length === expected.length && timingSafeEqual(given, expected) && Number(expires) * 1000 > now;
}
