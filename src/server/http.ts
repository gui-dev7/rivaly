import "server-only";

import type { z } from "zod";
import type { ApiMeta } from "@/types/domain";

/**
 * http.ts — o contrato da API própria.
 *
 *   sucesso  { data, meta }               meta.source: "rawg" | "local" | "seed"
 *   erro     { error: { code, message } } status 400, 404, 413, 415, 429, 502 ou 500
 *
 * Mensagens em PT-BR, sem stack trace e sem detalhe interno. Respostas de
 * erro nunca vão para cache.
 */

export class ApiProblem extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly headers: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** Cache para dados semeados: a CDN guarda 5 min e serve o antigo enquanto revalida. */
export const CACHE_SEED = "public, max-age=0, s-maxage=300, stale-while-revalidate=600";
/** Catálogo externo: 1 h na CDN (o fetch da RAWG também revalida a cada hora). */
export const CACHE_CATALOG = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400";

export function ok<T>(data: T, meta: ApiMeta, cache: string = CACHE_SEED): Response {
  return Response.json({ data, meta }, { headers: { "Cache-Control": cache } });
}

export function fail(status: number, code: string, message: string, headers: Record<string, string> = {}): Response {
  return Response.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

/** Primeira mensagem do zod, com o nome do campo na frente. */
function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  const field = issue?.path.join(".");
  return field ? `Parâmetro "${field}": ${issue.message}` : (issue?.message ?? "Entrada inválida.");
}

/** Valida a query string. Só chaves conhecidas são lidas. */
export function parseQuery<S extends z.ZodType>(schema: S, params: URLSearchParams): z.infer<S> {
  const raw = Object.fromEntries(params.entries());
  const result = schema.safeParse(raw);
  if (!result.success) throw new ApiProblem(400, "invalid_input", firstIssue(result.error));
  return result.data;
}

/** Valida um parâmetro de rota (slug, apelido, tag). */
export function parseParam<S extends z.ZodType>(schema: S, value: string, what: string): z.infer<S> {
  const result = schema.safeParse(value);
  if (!result.success) throw new ApiProblem(400, "invalid_input", `${what}: ${result.error.issues[0]?.message ?? "inválido."}`);
  return result.data;
}

/** Lê e valida um corpo JSON pequeno (Content-Type obrigatório, limite de tamanho). */
export async function parseJson<S extends z.ZodType>(request: Request, schema: S, maxBytes = 4096): Promise<z.infer<S>> {
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) {
    throw new ApiProblem(415, "unsupported_media_type", "Envie o corpo como JSON (Content-Type: application/json).");
  }
  const text = await request.text();
  if (text.length > maxBytes) throw new ApiProblem(413, "payload_too_large", "O corpo da requisição é grande demais.");
  let body: unknown;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    throw new ApiProblem(400, "invalid_json", "O corpo não é um JSON válido.");
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new ApiProblem(400, "invalid_input", firstIssue(result.error));
  return result.data;
}

/** IP do cliente (atrás da Vercel vem em x-forwarded-for). Só para o limite de requisições. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

/**
 * Injeção de falhas para demonstração. Só funciona com
 * ENABLE_FAULT_INJECTION=true; em produção, por padrão, é ignorada.
 *   ?simulate=slow   atrasa 1,5 s (mostra os skeletons)
 *   ?simulate=error  responde 502 (mostra o estado de erro)
 */
export async function maybeSimulate(simulate: "slow" | "error" | undefined): Promise<void> {
  if (!simulate || process.env.ENABLE_FAULT_INJECTION !== "true") return;
  if (simulate === "slow") await new Promise((resolve) => setTimeout(resolve, 1500));
  if (simulate === "error") {
    throw new ApiProblem(502, "simulated_failure", "Falha simulada para demonstração (ENABLE_FAULT_INJECTION).");
  }
}

/** Envolve um handler: erros conhecidos viram o envelope; o resto vira 500 genérico. */
export function route<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof ApiProblem) return fail(error.status, error.code, error.message, error.headers);
      // Log sem dados da requisição (nada de query, corpo ou cabeçalhos).
      console.error("[api] erro interno:", error instanceof Error ? error.name : "desconhecido");
      return fail(500, "internal_error", "Algo deu errado do nosso lado. Tente de novo em instantes.");
    }
  };
}
