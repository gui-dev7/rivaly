import "server-only";

import { z } from "zod";
import clansJson from "@/data/clans.json";
import fallbackJson from "@/data/games-fallback.json";
import playersJson from "@/data/players.json";
import { clanRoster, clanStats, compatibilityWith, seededRating, seededSeason, type ProfileLike, type RosterEntry } from "@/lib/domain/community";
import { arenaTierFor } from "@/lib/domain/elo";
import { currentWeekKey } from "@/lib/domain/rng";
import { DOMAIN, catalog, games } from "@/lib/reference";
import { ClanSchema, FallbackGameSchema, PlayerSchema } from "@/lib/validation/schemas";
import type { Clan, ClanDetail, ClanSummary, Player, PlayerDetail, PlayerSummary } from "@/types/domain";

/**
 * data-source.ts — a "API simulada": lê os JSON semeados de src/data.
 *
 * Cada arquivo é validado com zod no primeiro import. Um JSON quebrado
 * derruba o servidor na hora, com a lista do que está errado, em vez de
 * virar um bug silencioso numa tela qualquer. Também checa a integridade
 * entre arquivos (todo jogo citado existe, todo membro de clã existe).
 */

function load<S extends z.ZodType>(name: string, schema: S, raw: unknown): z.infer<S> {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues.slice(0, 5).map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    throw new Error(`src/data/${name} inválido:\n  ${issues.join("\n  ")}`);
  }
  return result.data;
}

export const players: Player[] = load("players.json", z.array(PlayerSchema), playersJson);
export const clans: Clan[] = load("clans.json", z.array(ClanSchema), clansJson);
export const fallbackGames = load("games-fallback.json", z.array(FallbackGameSchema), fallbackJson);

(function checkIntegrity() {
  const gameIds = new Set(games.map((game) => game.id));
  const playerIds = new Set(players.map((player) => player.id));
  for (const player of players) {
    for (const id of player.games) if (!gameIds.has(id)) throw new Error(`players.json: ${player.nickname} joga "${id}", que não existe em games.json.`);
  }
  for (const clan of clans) {
    for (const id of [clan.leaderId, ...clan.officers, ...clan.members]) {
      if (!playerIds.has(id)) throw new Error(`clans.json: [${clan.tag}] cita o jogador "${id}", que não existe.`);
    }
  }
})();

/* ============================================================
   CONSULTAS
   ============================================================ */

export const playerByHandle = (handle: string) => players.find((player) => player.handle === handle) ?? null;
export const clanByTag = (tag: string) => clans.find((clan) => clan.tag === tag.toUpperCase()) ?? null;

/** Clã de um jogador semeado e o papel dele lá. */
export function clanOfPlayer(playerId: string) {
  for (const clan of clans) {
    if (clan.leaderId === playerId) return { clan, role: "leader" as const };
    if (clan.officers.includes(playerId)) return { clan, role: "officer" as const };
    if (clan.members.includes(playerId)) return { clan, role: "member" as const };
  }
  return null;
}

export const rosterOf = (clan: Clan): RosterEntry[] => clanRoster(clan, players);

/** Há algo de perfil na query? (sem perfil, não há compatibilidade a mostrar) */
export const hasProfile = (profile: ProfileLike) =>
  Boolean(profile.mainGame || profile.rank || profile.playstyle || profile.schedules?.length || profile.roles?.length || profile.languages?.length);

/* ============================================================
   DTOs
   ============================================================ */

export function toPlayerSummary(player: Player, profile?: ProfileLike): PlayerSummary {
  const rating = seededRating(player, DOMAIN).rating;
  return {
    handle: player.handle,
    nickname: player.nickname,
    region: player.region,
    rank: player.rank,
    playstyle: player.playstyle,
    roles: player.roles,
    games: player.games,
    schedules: player.schedules,
    languages: player.languages,
    voiceChat: player.voiceChat,
    reputation: player.reputation,
    matches: player.matches,
    rating,
    tier: arenaTierFor(rating, catalog.arenaTiers),
    clanTag: clanOfPlayer(player.id)?.clan.tag ?? null,
    ...(profile && hasProfile(profile) ? { compatibility: compatibilityWith(player, profile, DOMAIN).total } : {}),
  };
}

export function toPlayerDetail(player: Player, profile?: ProfileLike): PlayerDetail {
  const membership = clanOfPlayer(player.id);
  const rating = seededRating(player, DOMAIN);
  return {
    ...toPlayerSummary(player, profile),
    bio: player.bio,
    ratingBreakdown: rating.breakdown,
    clan: membership ? { tag: membership.clan.tag, name: membership.clan.name, role: membership.role } : null,
    ...(profile && hasProfile(profile) ? { compatibilityResult: compatibilityWith(player, profile, DOMAIN) } : {}),
  };
}

export function toClanSummary(clan: Clan, compatibility?: number, now: Date = new Date()): ClanSummary {
  const roster = rosterOf(clan);
  const stats = clanStats(clan, roster, DOMAIN, currentWeekKey(now), now);
  return {
    id: clan.id,
    tag: clan.tag,
    name: clan.name,
    emblem: clan.emblem,
    focusGames: clan.focusGames,
    playstyle: clan.playstyle,
    region: clan.region,
    languages: clan.languages,
    minRank: clan.minRank,
    minReputation: clan.minReputation,
    policy: clan.policy,
    motto: clan.motto,
    members: roster.length,
    capacity: catalog.clanCapacity,
    top3Rating: stats.top3Rating,
    weekPoints: stats.weekPoints,
    level: stats.level,
    ...(compatibility !== undefined ? { compatibility } : {}),
  };
}

export function toClanDetail(
  clan: Clan,
  compatibility?: { total: number; factors: ClanDetail["compatibilityFactors"] },
  now: Date = new Date(),
): ClanDetail {
  const roster = rosterOf(clan);
  const stats = clanStats(clan, roster, DOMAIN, currentWeekKey(now), now);
  return {
    ...toClanSummary(clan, compatibility?.total, now),
    averageRating: stats.averageRating,
    roster: roster.map((entry) => ({
      handle: entry.player.handle,
      nickname: entry.player.nickname,
      role: entry.role,
      rating: seededRating(entry.player, DOMAIN).rating,
      rank: entry.player.rank,
    })),
    ...(compatibility ? { compatibilityFactors: compatibility.factors } : {}),
  };
}

export { seededSeason };
