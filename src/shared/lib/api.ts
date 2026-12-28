export class ApiError extends Error {
  constructor(message: string, public status: number, public fields: Record<string, string> = {}) {
    super(message);
  }
}

/** Chamada à API do próprio site. Sempre lança ApiError com texto pronto para exibir. */
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Sem conexão com o mural. Verifique sua internet e tente de novo.", 0);
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    throw new ApiError(
      payload?.error?.message ?? "O mural não respondeu. Tente de novo em instantes.",
      response.status,
      payload?.error?.fields,
    );
  }
  return payload.data as T;
}
