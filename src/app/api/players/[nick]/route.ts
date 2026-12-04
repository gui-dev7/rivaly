import type { NextRequest } from "next/server";
import { Nick, ProfileQuery } from "@/lib/validation/schemas";
import { playerByHandle, toPlayerDetail } from "@/server/data-source";
import { ApiProblem, ok, parseParam, parseQuery, route } from "@/server/http";
import { profileFromQuery } from "@/server/profile-query";

/** GET /api/players/:nick — Passaporte de um jogador semeado (+ compatibilidade com você). */
export const GET = route(async (request: NextRequest, context: RouteContext<"/api/players/[nick]">) => {
  const handle = parseParam(Nick, (await context.params).nick, "Apelido");
  const player = playerByHandle(handle);
  if (!player) throw new ApiProblem(404, "not_found", "Não encontramos esse jogador na comunidade.");

  const profile = profileFromQuery(parseQuery(ProfileQuery, request.nextUrl.searchParams));
  return ok(toPlayerDetail(player, profile), { source: "seed" });
});
