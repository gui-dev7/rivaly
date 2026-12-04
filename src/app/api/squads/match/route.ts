import { findMatches } from "@/lib/domain/compatibility";
import { DOMAIN } from "@/lib/reference";
import { MatchRequest } from "@/lib/validation/schemas";
import { players, toPlayerSummary } from "@/server/data-source";
import { ok, parseJson, route } from "@/server/http";
import type { Criteria, MatchResult } from "@/types/domain";

/**
 * POST /api/squads/match — o Squad Finder.
 * Corpo (JSON, validado com zod):
 *   { game, rank, schedule, playstyle, role, voiceChat, language, myRoles, myLanguages, limit }
 * Resposta: os jogadores mais compatíveis, cada um com o breakdown dos 7 fatores.
 */
export const POST = route(async (request: Request) => {
  const body = await parseJson(request, MatchRequest);

  const criteria: Criteria = {
    gameId: body.game,
    rank: body.rank,
    schedule: body.schedule,
    playstyle: body.playstyle,
    role: body.role,
    voiceChat: body.voiceChat,
  };
  // Idioma escolhido no filtro manda; senão, valem os idiomas do perfil.
  const seeker = { roles: body.myRoles, languages: body.language !== "any" ? [body.language] : body.myLanguages };

  const matches: MatchResult[] = findMatches(players, criteria, seeker, DOMAIN, { limit: body.limit }).map(({ player, result }) => ({
    player: toPlayerSummary(player),
    result,
  }));

  return ok(matches, { source: "seed", total: matches.length }, "no-store");
});
