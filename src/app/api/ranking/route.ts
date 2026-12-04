import type { NextRequest } from "next/server";
import { seededRating } from "@/lib/domain/community";
import { arenaTierFor } from "@/lib/domain/elo";
import { currentWeekKey } from "@/lib/domain/rng";
import { DOMAIN, catalog } from "@/lib/reference";
import { RankingQuery } from "@/lib/validation/schemas";
import { clanOfPlayer, clans, players, rosterOf, seededSeason, toClanSummary } from "@/server/data-source";
import { maybeSimulate, ok, parseQuery, route } from "@/server/http";
import type { RankingRow } from "@/types/domain";

/**
 * GET /api/ranking — a tabela de pontuação da temporada (semana ISO).
 *   ?tab=players|clans&game=valorant&limit=50
 * Ordem: pontos da temporada (vitória 3, derrota 1); empate pelo rating.
 * A linha da pessoa é somada no navegador (o perfil é local).
 */
export const GET = route(async (request: NextRequest) => {
  const query = parseQuery(RankingQuery, request.nextUrl.searchParams);
  await maybeSimulate(query.simulate);
  const now = new Date();
  const week = currentWeekKey(now);

  let rows: Omit<RankingRow, "position">[];
  if (query.tab === "clans") {
    rows = clans
      .filter((clan) => !query.game || clan.focusGames.includes(query.game))
      .map((clan) => {
        const summary = toClanSummary(clan, undefined, now);
        return {
          id: clan.id,
          name: clan.name,
          tag: clan.tag,
          rating: summary.top3Rating,
          points: summary.weekPoints,
          wins: Math.round(summary.weekPoints / 18),
          members: rosterOf(clan).length,
        };
      });
  } else {
    rows = players
      .filter((player) => !query.game || player.games.includes(query.game))
      .map((player) => {
        const rating = seededRating(player, DOMAIN).rating;
        const season = seededSeason(player, DOMAIN, week, now);
        return {
          id: player.id,
          name: player.nickname,
          handle: player.handle,
          rating,
          tier: arenaTierFor(rating, catalog.arenaTiers),
          points: season.points,
          wins: season.wins,
          losses: season.losses,
          clanTag: clanOfPlayer(player.id)?.clan.tag ?? null,
        };
      });
  }

  const ranked = rows
    .sort((a, b) => b.points - a.points || b.rating - a.rating || a.name.localeCompare(b.name))
    .slice(0, query.limit)
    .map((row, index) => ({ ...row, position: index + 1 }));

  return ok(ranked, { source: "seed", total: ranked.length, week });
});
