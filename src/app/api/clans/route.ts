import type { NextRequest } from "next/server";
import { clanCompatibility } from "@/lib/domain/community";
import { DOMAIN } from "@/lib/reference";
import { ClansQuery } from "@/lib/validation/schemas";
import { clans, hasProfile, rosterOf, toClanSummary } from "@/server/data-source";
import { maybeSimulate, ok, parseQuery, route } from "@/server/http";
import { profileFromQuery } from "@/server/profile-query";

/**
 * GET /api/clans — clãs semeados, com a compatibilidade de cada um com você
 * (média do motor entre você e os membros) quando o perfil vem na query.
 *   ?search=nox&focus=valorant&policy=open   (+ campos de perfil)
 */
export const GET = route(async (request: NextRequest) => {
  const query = parseQuery(ClansQuery, request.nextUrl.searchParams);
  await maybeSimulate(query.simulate);

  const profile = profileFromQuery(query);
  const withProfile = hasProfile(profile);
  const search = query.search?.toLowerCase().replace(/[[\]]/g, "");

  const list = clans
    .filter((clan) => !query.focus || clan.focusGames.includes(query.focus))
    .filter((clan) => !query.policy || clan.policy === query.policy)
    .filter((clan) => !search || clan.name.toLowerCase().includes(search) || clan.tag.toLowerCase().includes(search))
    .map((clan) => toClanSummary(clan, withProfile ? clanCompatibility(clan, rosterOf(clan), profile, DOMAIN).total : undefined))
    .sort((a, b) => (b.compatibility ?? 0) - (a.compatibility ?? 0) || b.top3Rating - a.top3Rating);

  return ok(list, { source: "seed", total: list.length });
});
