import "server-only";
import { createHmac } from "node:crypto";
import { env } from "@/shared/config/env";

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const ok = (data: unknown, init?: ResponseInit) => Response.json({ data }, init);

/** Envolve um handler: erros conhecidos viram resposta clara; o resto vira 500 genérico. */
export function handle<A extends unknown[]>(fn: (request: Request, ...rest: A) => Promise<Response>) {
  return async (request: Request, ...rest: A): Promise<Response> => {
    try {
      return await fn(request, ...rest);
    } catch (error) {
      if (error instanceof HttpError) {
        const { status, code, message, fields } = error;
        return Response.json({ error: { code, message, fields } }, { status });
      }
      console.error(JSON.stringify({ level: "error", at: new Date().toISOString(), path: new URL(request.url).pathname, message: String(error) }));
      return Response.json(
        { error: { code: "interno", message: "O mural não respondeu. Tente de novo em instantes." } },
        { status: 500 },
      );
    }
  };
}

/** Bloqueia escritas vindas de outros sites. */
export function assertSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    throw new HttpError(403, "origem", "Envie pelo próprio site do mural.");
  }
}

export async function readJson(request: Request, maxBytes = 8192): Promise<unknown> {
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) {
    throw new HttpError(413, "tamanho", "A mensagem é grande demais.");
  }
  const text = await request.text();
  if (text.length > maxBytes) throw new HttpError(413, "tamanho", "A mensagem é grande demais.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "formato", "Não foi possível ler os dados enviados.");
  }
}

/** HMAC do IP: permite limitar envios sem guardar o endereço. */
export function ipHash(request: Request): string {
  // Atrás do Cloudflare Tunnel, X-Real-IP é o do túnel, igual para todos os visitantes.
  const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return createHmac("sha256", env().SESSION_SECRET).update(`ip:${ip}`).digest("hex");
}
