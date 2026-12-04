import type { NextRequest } from "next/server";
import { clanCompatibility } from "@/lib/domain/community";
import { DOMAIN } from "@/lib/reference";
import { ProfileQuery, Tag } from "@/lib/validation/schemas";
import { clanByTag, hasProfile, rosterOf, toClanDetail } from "@/server/data-source";
import { ApiProblem, ok, parseParam, parseQuery, route } from "@/server/http";
import { profileFromQuery } from "@/server/profile-query";

/** GET /api/clans/:tag — elenco, estatísticas e compatibilidade fator a fator. */
export const GET = route(async (request: NextRequest, context: RouteContext<"/api/clans/[tag]">) => {
  const tag = parseParam(Tag, (await context.params).tag, "Tag");
  const clan = clanByTag(tag);
  if (!clan) throw new ApiProblem(404, "not_found", "Não encontramos um clã com essa tag.");

  const profile = profileFromQuery(parseQuery(ProfileQuery, request.nextUrl.searchParams));
  const compatibility = hasProfile(profile) ? clanCompatibility(clan, rosterOf(clan), profile, DOMAIN) : undefined;
  return ok(toClanDetail(clan, compatibility), { source: "seed" });
});
