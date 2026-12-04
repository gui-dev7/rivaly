import type { NextRequest } from "next/server";
import { GamesQuery } from "@/lib/validation/schemas";
import { ApiProblem, CACHE_CATALOG, clientIp, maybeSimulate, ok, parseQuery, route } from "@/server/http";
import { catalogLimiter } from "@/server/rate-limit";
import { searchGames } from "@/server/rawg";

/**
 * GET /api/games — catálogo de jogos (RAWG, com reserva no catálogo local).
 *   ?search=elden&page=1&pageSize=12&genre=action&platform=pc&sort=popular
 * Resposta: { data: GameSummary[], meta: { source, total, page, pageSize } }
 */
export const GET = route(async (request: NextRequest) => {
  const limit = catalogLimiter.check(clientIp(request));
  if (!limit.ok) {
    throw new ApiProblem(429, "rate_limited", `Muitas buscas seguidas. Espere ${limit.retryAfterSeconds} s e tente de novo.`, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  const query = parseQuery(GamesQuery, request.nextUrl.searchParams);
  await maybeSimulate(query.simulate);

  const result = await searchGames(query);
  return ok(
    result.items,
    { source: result.source, total: result.total, page: query.page, pageSize: query.pageSize },
    // Resposta do catálogo local por falta de RAWG não fica 1 h em cache.
    result.source === "rawg" ? CACHE_CATALOG : "no-store",
  );
});
