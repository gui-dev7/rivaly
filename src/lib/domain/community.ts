/**
 * community.ts — o motor da comunidade simulada.
 *
 * A RIVALY não tem outros usuários reais: os jogadores e clãs vêm de
 * src/data, e tudo o que eles "fazem" é decidido aqui, por regras
 * explícitas. Três princípios (os mesmos da V3):
 *   1. Determinístico: sorteios via rng.ts, semeados com apelido, entidade
 *      e semana ISO. Nada de Math.random().
 *   2. Explicável: toda decisão devolve { decision, reasons[], score, threshold }.
 *   3. Puro: nada é gravado aqui. Quem chama aplica os efeitos.
 */

import type { Clan, Criteria, Decision, DomainData, Player, Reason } from "@/types/domain";
import { calculateCompatibility } from "./compatibility";
import { seasonPoints } from "./elo";
import { rngFor } from "./rng";
import { clanLevelFromXp } from "./xp";

const label = (list: { id: string; label: string }[], id: string) => list.find((item) => item.id === id)?.label ?? id;

/* ============================================================
   RATING DE ARENA DOS JOGADORES SEMEADOS
     700 base
     + 95  por degrau do rank (Sem rank = 0 ... Elite = 7)
     + 5   por ponto de reputação acima de 60
     + 40 × log10(partidas + 1)   (experiência, com retorno decrescente)
   ============================================================ */

export function seededRating(player: Player, data: DomainData) {
  const rankIndex = Math.max(0, data.catalog.rankLadder.findIndex((rank) => rank.id === player.rank));
  const rankPart = rankIndex * 95;
  const repPart = (Number(player.reputation) - 60) * 5;
  const expPart = Math.round(Math.log10((Number(player.matches) || 0) + 1) * 40);
  const rating = Math.round(700 + rankPart + repPart + expPart);
  return {
    rating,
    breakdown: [
      { label: "Base", value: 700 },
      { label: `Rank ${label(data.catalog.rankLadder, player.rank)} (${rankIndex} × 95)`, value: rankPart },
      { label: `Reputação ${player.reputation} ((rep − 60) × 5)`, value: repPart },
      { label: `${player.matches} partidas (40 × log10(n + 1))`, value: expPart },
    ],
  };
}

/**
 * Temporada simulada de um jogador (a semana ISO é a temporada). Quem tem
 * rating maior vence mais, mas ninguém vence sempre; as partidas "vão
 * acontecendo" conforme os dias da semana passam.
 */
export function seededSeason(player: Player, data: DomainData, week: string, now: Date = new Date()) {
  const rng = rngFor(player.id, week, "season");
  const rating = seededRating(player, data).rating;
  const weekday = now.getDay() || 7;
  const played = Math.round(rng.int(4, 14) * (weekday / 7));
  const winRate = Math.min(0.78, Math.max(0.28, 0.5 + (rating - 1200) / 1600));
  let wins = 0;
  for (let i = 0; i < played; i += 1) if (rng.next() < winRate) wins += 1;
  const losses = played - wins;
  return { wins, losses, points: seasonPoints(wins, losses) };
}

/* ============================================================
   PERFIL → BUSCA
   O motor compara uma busca com um jogador; aqui a "busca" é o perfil.
   ============================================================ */

export type ProfileLike = {
  mainGame?: string | null;
  games?: string[];
  rank?: string;
  schedules?: string[];
  playstyle?: string;
  roles?: string[];
  languages?: string[];
  voiceChat?: boolean | "any";
};

export function criteriaFromProfile(profile: ProfileLike, gameId: string | null = null): Criteria {
  return {
    gameId: gameId ?? profile.mainGame ?? profile.games?.[0] ?? null,
    rank: profile.rank && profile.rank !== "Unranked" ? profile.rank : "any",
    schedule: profile.schedules?.[0] ?? "any",
    playstyle: profile.playstyle || "any",
    role: "any",
    voiceChat: profile.voiceChat ?? "any",
  };
}

export function compatibilityWith(player: Player, profile: ProfileLike, data: DomainData, gameId: string | null = null) {
  return calculateCompatibility(player, criteriaFromProfile(profile, gameId), {
    roles: profile.roles ?? [],
    languages: profile.languages ?? [],
  }, data);
}

/* ============================================================
   CLÃS
   ============================================================ */

export type RosterEntry = { player: Player; role: "leader" | "officer" | "member" };

/** Líder, oficiais e membros semeados, nessa ordem, sem repetição. */
export function clanRoster(clan: Clan, players: Player[]): RosterEntry[] {
  const out: RosterEntry[] = [];
  const push = (id: string, role: RosterEntry["role"]) => {
    const player = players.find((candidate) => candidate.id === id);
    if (player && !out.some((entry) => entry.player.id === id)) out.push({ player, role });
  };
  push(clan.leaderId, "leader");
  clan.officers.forEach((id) => push(id, "officer"));
  clan.members.forEach((id) => push(id, "member"));
  return out;
}

/** Compatibilidade do clã com você: média do motor entre você e cada membro. */
export function clanCompatibility(clan: Clan, roster: RosterEntry[], profile: ProfileLike, data: DomainData) {
  if (roster.length === 0) return { total: 0, factors: [] as { key: string; label: string; weight: number; earned: number }[] };
  const results = roster.map((entry) => compatibilityWith(entry.player, profile, data, clan.focusGames[0]));
  const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  return {
    total: Math.round(average(results.map((result) => result.total))),
    factors: results[0].breakdown.map((part, index) => ({
      key: part.key,
      label: part.label,
      weight: part.weight,
      earned: Math.round(average(results.map((result) => result.breakdown[index].earned)) * 10) / 10,
    })),
  };
}

/** Pontos da semana dos membros semeados (crescem ao longo da semana). */
export function simulatedClanWeekPoints(clan: Clan, roster: RosterEntry[], week: string, now: Date = new Date()) {
  const weekday = now.getDay() || 7;
  const elapsed = Math.min(1, weekday / 7);
  return roster.reduce((sum, entry) => {
    const weekly = rngFor(clan.id, entry.player.id, week, "clan-week").int(20, 70);
    return sum + Math.round(weekly * elapsed);
  }, 0);
}

export function clanStats(clan: Clan, roster: RosterEntry[], data: DomainData, week: string, now: Date = new Date()) {
  const ratings = roster.map((entry) => seededRating(entry.player, data).rating);
  const average = (values: number[]) => (values.length ? Math.round(values.reduce((s, v) => s + v, 0) / values.length) : 0);
  const top3 = [...ratings].sort((a, b) => b - a).slice(0, 3);
  // XP do clã: soma de rating/4 dos membros (estável); nível = 1 + ⌊√(xp / 120)⌋.
  const xp = ratings.reduce((sum, rating) => sum + Math.round(rating / 4), 0);
  const weekPoints = simulatedClanWeekPoints(clan, roster, week, now);
  return {
    averageRating: average(ratings),
    top3Rating: average(top3),
    xp,
    level: clanLevelFromXp(xp),
    weekPoints,
    seasonWins: Math.round(weekPoints / 18),
    vacancies: data.catalog.clanCapacity - roster.length,
  };
}

/* ============================================================
   REQUISITOS E CANDIDATURA
   ============================================================ */

/** Só os campos de clã que as decisões usam (serve para a semente e para o DTO da API). */
export type ClanForDecision = Pick<Clan, "id" | "tag" | "name" | "policy" | "focusGames" | "playstyle" | "minRank" | "minReputation">;

export function requirementChecks(
  clan: Pick<Clan, "minRank" | "minReputation">,
  profile: { rank?: string },
  reputation: number,
  rosterSize: number,
  data: DomainData,
) {
  const ladder = data.catalog.rankLadder;
  const rankIndex = (id: string) => Math.max(0, ladder.findIndex((rank) => rank.id === id));
  const rankLabel = (id: string) => label(ladder, id);
  const userRank = profile.rank ?? "Unranked";
  const rankOk = rankIndex(userRank) >= rankIndex(clan.minRank);
  const repOk = reputation >= clan.minReputation;
  const vacancy = data.catalog.clanCapacity - rosterSize;

  return [
    {
      id: "rank",
      ok: rankOk,
      text: rankOk
        ? `Seu rank (${rankLabel(userRank)}) cumpre o mínimo (${rankLabel(clan.minRank)}).`
        : `O clã exige rank ${rankLabel(clan.minRank)} ou superior. O seu é ${rankLabel(userRank)}.`,
    },
    {
      id: "reputation",
      ok: repOk,
      text: repOk
        ? `Sua reputação (${reputation}) cumpre o mínimo de ${clan.minReputation}.`
        : `O clã pede reputação ${clan.minReputation} ou mais. A sua é ${reputation}.`,
    },
    {
      id: "vacancy",
      ok: vacancy > 0,
      text: vacancy > 0 ? `Há ${vacancy} ${vacancy === 1 ? "vaga" : "vagas"} no clã.` : `O clã está cheio (${rosterSize} de ${data.catalog.clanCapacity}).`,
    },
  ];
}

export type ApplicationInput = {
  clan: ClanForDecision;
  profile: ProfileLike & { nick: string };
  reputation: number;
  compatibility: number;
  rosterSize: number;
  message?: string;
  userGames: string[];
  week: string;
};

/**
 * O clã avalia a entrada. Clã "aberto" aceita quem cumpre os requisitos;
 * "candidatura" soma pontos (compatibilidade, jogos foco, estilo, mensagem
 * e a avaliação semanal do líder, sorteada de forma determinística) e aceita
 * a partir de 65. "Só convite" sempre recusa com o motivo.
 */
export function decideApplication(input: ApplicationInput, data: DomainData): Decision {
  const { clan, profile, reputation, compatibility, rosterSize, message = "", userGames, week } = input;
  const threshold = 65;
  const gameTitle = (id: string) => data.games.find((game) => game.id === id)?.title ?? id;
  const playstyleIndex = (id: string) => data.catalog.playstyles.findIndex((style) => style.id === id);
  const reasons: Reason[] = [];

  if (clan.policy === "invite") {
    return {
      decision: "declined",
      reasons: [{ ok: false, text: `O [${clan.tag}] só aceita quem é convidado por um membro.` }],
      score: 0,
      threshold,
      summary: `O [${clan.tag}] é fechado: só entra quem recebe convite.`,
    };
  }

  const hard = requirementChecks(clan, profile, reputation, rosterSize, data);
  reasons.push(...hard.map(({ ok, text }) => ({ ok, text })));
  const failed = hard.find((check) => !check.ok);
  if (failed) return { decision: "declined", reasons, score: 0, threshold, summary: failed.text };

  if (clan.policy === "open") {
    return {
      decision: "accepted",
      reasons: [...reasons, { ok: true, text: "Clã aberto: quem cumpre os requisitos entra na hora." }],
      score: 100,
      threshold,
      summary: `Você entrou no [${clan.tag}].`,
    };
  }

  let score = compatibility;
  reasons.push({ ok: compatibility >= 55, text: `Compatibilidade média com o elenco: ${compatibility}%.`, points: compatibility });

  const sharedFocus = clan.focusGames.filter((id) => userGames.includes(id));
  if (sharedFocus.length > 0) {
    score += 10;
    reasons.push({ ok: true, text: `Você joga ${gameTitle(sharedFocus[0])}, um dos jogos foco do clã.`, points: 10 });
  } else {
    score -= 10;
    reasons.push({ ok: false, text: `Você não joga nenhum dos jogos foco (${clan.focusGames.map(gameTitle).join(", ")}).`, points: -10 });
  }

  const styleGap = Math.abs(playstyleIndex(profile.playstyle || "balanced") - playstyleIndex(clan.playstyle));
  if (styleGap <= 1) {
    score += 5;
    reasons.push({ ok: true, text: `Estilo de jogo próximo do clã (${label(data.catalog.playstyles, clan.playstyle)}).`, points: 5 });
  } else {
    score -= 10;
    reasons.push({
      ok: false,
      text: `Estilos distantes: você joga ${label(data.catalog.playstyles, profile.playstyle ?? "balanced")}, o clã joga ${label(data.catalog.playstyles, clan.playstyle)}.`,
      points: -10,
    });
  }

  const text = message.toLowerCase();
  const mentions =
    clan.focusGames.some((id) => text.includes(gameTitle(id).toLowerCase())) ||
    text.includes(clan.tag.toLowerCase()) ||
    text.includes(clan.name.toLowerCase());
  if (mentions) {
    score += 5;
    reasons.push({ ok: true, text: "A mensagem fala do clã ou dos jogos foco.", points: 5 });
  }

  const mood = rngFor(profile.nick.toLowerCase(), clan.id, week, "application").int(-6, 6);
  score += mood;
  reasons.push({ ok: mood >= 0, text: `Avaliação do líder nesta semana (sorteio determinístico): ${mood >= 0 ? "+" : ""}${mood}.`, points: mood });

  const accepted = score >= threshold;
  reasons.push({ ok: accepted, text: `Nota final ${Math.round(score)}; o clã aceita a partir de ${threshold}.` });

  return {
    decision: accepted ? "accepted" : "declined",
    reasons,
    score: Math.round(score),
    threshold,
    summary: accepted
      ? `O [${clan.tag}] aceitou sua candidatura.`
      : `O [${clan.tag}] recusou por enquanto. Nota ${Math.round(score)} de ${threshold} necessários.`,
  };
}
