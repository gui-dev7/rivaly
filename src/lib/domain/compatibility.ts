/**
 * compatibility.ts — o Motor de Compatibilidade (7 fatores).
 *
 * Dado o que a pessoa procura (Criteria) e um jogador, devolve uma nota de
 * 0 a 100 e o breakdown: onde cada ponto foi ganho e onde foi perdido.
 * Sem Math.random(): as mesmas entradas dão sempre a mesma nota.
 *
 *   Jogo ............ 20      Função ........... 15
 *   Rank ............ 15      Comunicação ...... 10
 *   Horário ......... 15      Reputação ........ 10
 *   Estilo de jogo .. 15      Total ........... 100
 *
 *   total = round( Σ peso × (nota / 100) )      (soma ponderada, 1º grau)
 *
 * Portado de js/domain/compatibility.js (V3) sem mudar pesos, notas nem
 * textos. A diferença: os dados de referência (catálogo e jogos) entram
 * como parâmetro, então o módulo é puro e roda no servidor e nos testes.
 */

import type {
  BreakdownPart,
  CompatibilityResult,
  Criteria,
  DomainData,
  FactorResult,
  Player,
  Seeker,
  Tier,
} from "@/types/domain";
import { weightedSum } from "./xp";

export const WEIGHTS = {
  game: 20,
  rank: 15,
  schedule: 15,
  playstyle: 15,
  role: 15,
  communication: 10,
  reputation: 10,
} as const;

export const TIERS: Tier[] = [
  { id: "excellent", min: 90, label: "Match Excelente" },
  { id: "great", min: 75, label: "Match Ótimo" },
  { id: "good", min: 60, label: "Match Bom" },
  { id: "low", min: 0, label: "Compatibilidade Baixa" },
];

export const tierFor = (total: number): Tier => TIERS.find((tier) => total >= tier.min) ?? TIERS[TIERS.length - 1];

const RANK_BY_DISTANCE = [100, 85, 62, 38, 20, 8];
const SCHEDULE_BY_DISTANCE = [100, 72, 42, 20, 10];
const PLAYSTYLE_BY_DISTANCE = [100, 74, 44, 18];

/* ---------- Ajudantes de leitura do catálogo ---------- */

function helpers(data: DomainData) {
  const { catalog, games } = data;
  const labelOf = (list: { id: string; label: string }[], id: string) => list.find((item) => item.id === id)?.label ?? id;
  return {
    gameById: (id: string | null) => (id ? (games.find((game) => game.id === id) ?? null) : null),
    rankLabel: (id: string) => labelOf(catalog.rankLadder, id),
    genreLabel: (id: string) => labelOf(catalog.genres, id),
    scheduleLabel: (id: string) => labelOf(catalog.schedules, id),
    playstyleLabel: (id: string) => labelOf(catalog.playstyles, id),
    roleLabel: (id: string) => labelOf(catalog.roles, id),
    languageLabel: (id: string) => labelOf(catalog.languages, id),
    rankIndex: (id: string) => catalog.rankLadder.findIndex((rank) => rank.id === id),
    scheduleIndex: (id: string) => catalog.schedules.findIndex((slot) => slot.id === id),
    playstyleIndex: (id: string) => catalog.playstyles.findIndex((style) => style.id === id),
    complementary: (role: string) => catalog.complementaryRoles[role] ?? [],
  };
}

/* ============================================================
   1. JOGO — 20
   ============================================================ */

export function gameFactor(player: Player, criteria: Criteria, data: DomainData): FactorResult {
  const h = helpers(data);
  const target = h.gameById(criteria.gameId);
  if (!target) return { score: 70, reason: "Nenhum jogo específico selecionado", positive: false };
  if (player.games.includes(target.id)) return { score: 100, reason: `Joga ${target.title}`, positive: true };

  const playerGenres = new Set(player.games.flatMap((id) => h.gameById(id)?.genre ?? []));
  const shared = target.genre.filter((genre) => playerGenres.has(genre));
  if (shared.length >= 2) {
    return { score: 62, reason: `Joga gêneros parecidos (${shared.map(h.genreLabel).join(", ")})`, positive: false };
  }
  if (shared.length === 1) {
    return { score: 48, reason: `Alguma coincidência de gênero (${h.genreLabel(shared[0])})`, positive: false };
  }
  return { score: 15, reason: `Não joga ${target.title}`, positive: false };
}

/* ============================================================
   2. RANK — 15 (distância na escada universal)
   ============================================================ */

export function rankFactor(player: Player, criteria: Criteria, data: DomainData): FactorResult {
  const h = helpers(data);
  if (!criteria.rank || criteria.rank === "any") return { score: 82, reason: "Sem exigência de rank", positive: false };
  const targetIndex = h.rankIndex(criteria.rank);
  const playerIndex = h.rankIndex(player.rank);
  if (targetIndex < 0 || playerIndex < 0) return { score: 60, reason: "Rank não comparável", positive: false };

  const distance = Math.abs(targetIndex - playerIndex);
  const score = RANK_BY_DISTANCE[Math.min(distance, RANK_BY_DISTANCE.length - 1)];
  if (distance === 0) return { score, reason: `Mesmo rank (${h.rankLabel(player.rank)})`, positive: true };
  if (distance === 1) return { score, reason: `Um degrau de diferença (${h.rankLabel(player.rank)})`, positive: true };
  return {
    score,
    reason: `${distance} degraus de diferença (${h.rankLabel(player.rank)} contra ${h.rankLabel(criteria.rank)})`,
    positive: false,
  };
}

/* ============================================================
   3. HORÁRIO — 15 (lista ordenada; vale o melhor horário do jogador)
   ============================================================ */

export function scheduleFactor(player: Player, criteria: Criteria, data: DomainData): FactorResult {
  const h = helpers(data);
  if (!criteria.schedule || criteria.schedule === "any") {
    return { score: 80, reason: "Horário flexível solicitado", positive: false };
  }
  const targetIndex = h.scheduleIndex(criteria.schedule);
  const distances = player.schedules
    .map((slot) => h.scheduleIndex(slot))
    .filter((index) => index >= 0)
    .map((index) => Math.abs(index - targetIndex));
  if (distances.length === 0) return { score: 40, reason: "Sem informação de horário", positive: false };

  const distance = Math.min(...distances);
  const score = SCHEDULE_BY_DISTANCE[Math.min(distance, SCHEDULE_BY_DISTANCE.length - 1)];
  const targetLabel = h.scheduleLabel(criteria.schedule);
  if (distance === 0) return { score, reason: `Mesmo horário (${targetLabel})`, positive: true };
  if (distance === 1) return { score, reason: `Horário próximo (${targetLabel})`, positive: true };
  return {
    score,
    reason: `Costuma estar online em outro horário (${player.schedules.map(h.scheduleLabel).join(", ")})`,
    positive: false,
  };
}

/* ============================================================
   4. ESTILO DE JOGO — 15 (casual → hardcore)
   ============================================================ */

export function playstyleFactor(player: Player, criteria: Criteria, data: DomainData): FactorResult {
  const h = helpers(data);
  if (!criteria.playstyle || criteria.playstyle === "any") {
    return { score: 80, reason: "Qualquer estilo de jogo aceito", positive: false };
  }
  const targetIndex = h.playstyleIndex(criteria.playstyle);
  const playerIndex = h.playstyleIndex(player.playstyle);
  if (targetIndex < 0 || playerIndex < 0) return { score: 60, reason: "Estilo de jogo não comparável", positive: false };

  const distance = Math.abs(targetIndex - playerIndex);
  const score = PLAYSTYLE_BY_DISTANCE[Math.min(distance, PLAYSTYLE_BY_DISTANCE.length - 1)];
  const playerLabel = h.playstyleLabel(player.playstyle);
  if (distance === 0) return { score, reason: `Mesmo estilo de jogo (${playerLabel})`, positive: true };
  if (distance === 1) return { score, reason: `Estilo de jogo parecido (${playerLabel})`, positive: true };
  return { score, reason: `Intensidade diferente (${playerLabel})`, positive: false };
}

/* ============================================================
   5. FUNÇÃO — 15 (preencher lacunas vale mais que repetir função)
   ============================================================ */

export function roleFactor(player: Player, criteria: Criteria, seekerRoles: string[], data: DomainData): FactorResult {
  const h = helpers(data);
  const pairScore = (userRole: string, playerRole: string) => {
    if (userRole === playerRole) return 52;
    if (h.complementary(userRole).includes(playerRole)) return 100;
    return 74;
  };

  const wanted = criteria.role && criteria.role !== "any" ? [criteria.role] : seekerRoles;
  if (!wanted || wanted.length === 0) return { score: 75, reason: "Sem função preferida no seu Passaporte", positive: false };
  if (!player.roles || player.roles.length === 0) return { score: 60, reason: "Jogador sem função declarada", positive: false };

  let best = { score: 0, userRole: wanted[0], playerRole: player.roles[0] };
  wanted.forEach((userRole) => {
    player.roles.forEach((playerRole) => {
      const score = pairScore(userRole, playerRole);
      if (score > best.score) best = { score, userRole, playerRole };
    });
  });

  const playerLabel = h.roleLabel(best.playerRole);
  const userLabel = h.roleLabel(best.userRole);
  if (best.score === 100) {
    return { score: 100, reason: `Função complementar (${playerLabel} cobre sua ${userLabel})`, positive: true };
  }
  if (best.score === 52) {
    return { score: 52, reason: `Mesma função que a sua (${playerLabel}) — vocês se sobrepõem`, positive: false };
  }
  return { score: best.score, reason: `Função compatível (${playerLabel})`, positive: true };
}

/* ============================================================
   6. COMUNICAÇÃO — 10 (voz é a base; idioma em comum multiplica)
   ============================================================ */

export function communicationFactor(player: Player, criteria: Criteria, seekerLanguages: string[], data: DomainData): FactorResult {
  const h = helpers(data);
  let base: number;
  let reason: string;
  let positive: boolean;

  const wantsVoice = criteria.voiceChat === true;
  const indifferent = criteria.voiceChat === "any" || criteria.voiceChat === undefined;

  if (indifferent) {
    base = 82;
    reason = player.voiceChat ? "Usa chat de voz" : "Prefere apenas texto";
    positive = false;
  } else if (wantsVoice && player.voiceChat) {
    base = 100;
    reason = "Ambos usam chat de voz";
    positive = true;
  } else if (!wantsVoice && !player.voiceChat) {
    base = 88;
    reason = "Ambos preferem jogar sem voz";
    positive = true;
  } else if (wantsVoice && !player.voiceChat) {
    base = 25;
    reason = "Não usa chat de voz";
    positive = false;
  } else {
    base = 70;
    reason = "Usa chat de voz; você pediu apenas texto";
    positive = false;
  }

  if (seekerLanguages.length > 0) {
    const shared = player.languages.filter((language) => seekerLanguages.includes(language));
    if (shared.length === 0) {
      return {
        score: Math.round(base * 0.6),
        reason: `Nenhum idioma em comum (fala ${player.languages.map(h.languageLabel).join(", ")})`,
        positive: false,
      };
    }
    if (positive) return { score: base, reason: `${reason}, fala ${shared.map(h.languageLabel).join(", ")}`, positive: true };
  }
  return { score: base, reason, positive };
}

/* ============================================================
   7. REPUTAÇÃO — 10 (dado semeado, usado como está)
   ============================================================ */

export function reputationFactor(player: Player): FactorResult {
  const reputation = Math.max(0, Math.min(100, Number(player.reputation) || 0));
  if (reputation >= 90) return { score: reputation, reason: `Reputação excepcional (${reputation})`, positive: true };
  if (reputation >= 80) return { score: reputation, reason: `Reputação alta (${reputation})`, positive: true };
  if (reputation >= 70) return { score: reputation, reason: `Reputação sólida (${reputation})`, positive: false };
  return { score: reputation, reason: `Reputação em construção (${reputation})`, positive: false };
}

/* ============================================================
   TOTAL
   ============================================================ */

export function calculateCompatibility(
  player: Player,
  criteria: Criteria,
  seeker: Seeker | null,
  data: DomainData,
): CompatibilityResult {
  const roles = seeker?.roles ?? [];
  const languages = seeker?.languages ?? [];

  const parts = [
    { key: "game", label: "Jogo", weight: WEIGHTS.game, ...gameFactor(player, criteria, data) },
    { key: "rank", label: "Rank", weight: WEIGHTS.rank, ...rankFactor(player, criteria, data) },
    { key: "schedule", label: "Horário", weight: WEIGHTS.schedule, ...scheduleFactor(player, criteria, data) },
    { key: "playstyle", label: "Estilo de jogo", weight: WEIGHTS.playstyle, ...playstyleFactor(player, criteria, data) },
    { key: "role", label: "Função", weight: WEIGHTS.role, ...roleFactor(player, criteria, roles, data) },
    { key: "communication", label: "Comunicação", weight: WEIGHTS.communication, ...communicationFactor(player, criteria, languages, data) },
    { key: "reputation", label: "Reputação", weight: WEIGHTS.reputation, ...reputationFactor(player) },
  ] as const;

  const breakdown: BreakdownPart[] = parts.map((part) => {
    const earned = (part.score / 100) * part.weight;
    return {
      ...part,
      earned: Math.round(earned * 10) / 10,
      lost: Math.round((part.weight - earned) * 10) / 10,
    };
  });

  // Soma ponderada Σ peso × nota (1º grau em cada fator).
  const total = Math.round(
    weightedSum(
      parts.map((part) => part.weight),
      parts.map((part) => part.score / 100),
    ),
  );

  return {
    total,
    tier: tierFor(total),
    breakdown,
    highlights: breakdown.filter((part) => part.positive),
    deductions: breakdown.filter((part) => part.lost >= 1.5).sort((a, b) => b.lost - a.lost),
  };
}

/**
 * Ordena o elenco simulado contra uma busca. Primeiro filtra quem joga o
 * jogo ou um gênero vizinho; se sobrarem menos de 4, usa todos (melhor
 * notas baixas honestas do que lista vazia). Desempate: reputação, depois id.
 */
export function findMatches(
  players: Player[],
  criteria: Criteria,
  seeker: Seeker | null,
  data: DomainData,
  { limit = 8 }: { limit?: number } = {},
) {
  const h = helpers(data);
  const target = h.gameById(criteria.gameId);
  const relevant = target
    ? players.filter((player) => {
        if (player.games.includes(target.id)) return true;
        const genres = new Set(player.games.flatMap((id) => h.gameById(id)?.genre ?? []));
        return target.genre.some((genre) => genres.has(genre));
      })
    : players;
  const pool = relevant.length >= 4 ? relevant : players;

  return pool
    .map((player) => ({ player, result: calculateCompatibility(player, criteria, seeker, data) }))
    .sort((a, b) => {
      const byScore = b.result.total - a.result.total;
      if (byScore !== 0) return byScore;
      const byReputation = b.player.reputation - a.player.reputation;
      if (byReputation !== 0) return byReputation;
      return a.player.id.localeCompare(b.player.id);
    })
    .slice(0, limit);
}
