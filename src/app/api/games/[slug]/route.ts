import type { NextRequest } from "next/server";
import { z } from "zod";
import { Slug } from "@/lib/validation/schemas";
import { ApiProblem, CACHE_CATALOG, clientIp, maybeSimulate, ok, parseParam, parseQuery, route } from "@/server/http";
import { catalogLimiter } from "@/server/rate-limit";
import { getGame } from "@/server/rawg";

/** GET /api/games/:slug — detalhe de um jogo (RAWG ou catálogo local). 404 se não existir. */
export const GET = route(async (request: NextRequest, context: RouteContext<"/api/games/[slug]">) => {
  const limit = catalogLimiter.check(clientIp(request));
  if (!limit.ok) {
    throw new ApiProblem(429, "rate_limited", `Muitas requisições seguidas. Espere ${limit.retryAfterSeconds} s.`, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  const slug = parseParam(Slug, (await context.params).slug, "Jogo");
  const { simulate } = parseQuery(z.object({ simulate: z.enum(["slow", "error"]).optional() }), request.nextUrl.searchParams);
  await maybeSimulate(simulate);

  const { game, source } = await getGame(slug);
  if (!game) throw new ApiProblem(404, "not_found", "Não encontramos esse jogo no catálogo.");
  return ok(game, { source }, source === "rawg" ? CACHE_CATALOG : "no-store");
});
