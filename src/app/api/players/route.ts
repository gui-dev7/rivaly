import type { NextRequest } from "next/server";
import { PlayersQuery } from "@/lib/validation/schemas";
import { players, toPlayerSummary } from "@/server/data-source";
import { maybeSimulate, ok, parseQuery, route } from "@/server/http";
import { profileFromQuery } from "@/server/profile-query";

/**
 * GET /api/players — jogadores semeados (API simulada).
 *   ?game=valorant&search=nova&limit=12   (+ campos de perfil para a compatibilidade)
 */
export const GET = route(async (request: NextRequest) => {
  const query = parseQuery(PlayersQuery, request.nextUrl.searchParams);
  await maybeSimulate(query.simulate);

  const profile = profileFromQuery(query);
  const search = query.search?.toLowerCase();
  const list = players
    .filter((player) => !query.game || player.games.includes(query.game))
    .filter((player) => !search || player.nickname.toLowerCase().includes(search))
    .map((player) => toPlayerSummary(player, profile))
    .sort((a, b) => (b.compatibility ?? 0) - (a.compatibility ?? 0) || b.rating - a.rating)
    .slice(0, query.limit);

  return ok(list, { source: "seed", total: list.length });
});
