/**
 * elo.ts — rating da Arena no estilo Elo.
 *
 *   expectativa   E  = 1 / (1 + 10^((Rb − Ra) / 400))        (logística)
 *   variação      ΔR = round(K × (S − E))   S = 1 vitória, 0 derrota (1º grau)
 *   K             40 nas 10 primeiras partidas, 32 depois
 *   piso          100 (o rating nunca cai abaixo disso)
 *   bônus de equilíbrio (2º grau)  B(p) = 40 × 4p(1 − p): máximo com 50% de chance
 *
 * O resultado de um duelo é determinístico: um número de rngFor() é
 * comparado com E (sorteio < E → vitória). A prévia mostra a conta.
 * Portado de formulas.js e arena-store.js (V3).
 */

import type { ArenaTier } from "@/types/domain";
import { quadratic } from "./xp";
import { rngFor } from "./rng";

export const ELO = { start: 1000, kNew: 40, kSettled: 32, newMatches: 10, floor: 100 } as const;

export const kFactor = (matches: number) => (matches < ELO.newMatches ? ELO.kNew : ELO.kSettled);

export const expectedScore = (rating: number, opponentRating: number) =>
  1 / (1 + 10 ** ((opponentRating - rating) / 400));

export const ratingDelta = (k: number, expected: number, result: 0 | 1) => Math.round(k * (result - expected));

export const SEASON_POINTS = { win: 3, loss: 1 } as const;
export const seasonPoints = (wins: number, losses: number) => SEASON_POINTS.win * wins + SEASON_POINTS.loss * losses;

export const BALANCE_BONUS_MAX = 40;
export const BALANCE_PARABOLA = { a: -4 * BALANCE_BONUS_MAX, b: 4 * BALANCE_BONUS_MAX, c: 0 } as const;

export function balanceBonus(chance: number): number {
  const p = Math.min(1, Math.max(0, Number(chance) || 0));
  const { a, b, c } = BALANCE_PARABOLA;
  return Math.round(quadratic(a, b, c)(p));
}

/** Quanto o rating sobe numa vitória e cai numa derrota. */
export function ratingDeltas(rating: number, opponentRating: number, matches: number) {
  const k = kFactor(matches);
  const expected = expectedScore(rating, opponentRating);
  return { k, expected, win: ratingDelta(k, expected, 1), loss: ratingDelta(k, expected, 0) };
}

/** R' = max(piso, R + K × (S − E)) */
export function updateRating(rating: number, opponentRating: number, matches: number, won: boolean) {
  const { k, expected } = ratingDeltas(rating, opponentRating, matches);
  const delta = ratingDelta(k, expected, won ? 1 : 0);
  return { before: rating, after: Math.max(ELO.floor, rating + delta), delta, k, expected };
}

/* ---------- Tiers ---------- */

export function arenaTierFor(rating: number, tiers: ArenaTier[]): ArenaTier {
  return [...tiers].reverse().find((tier) => rating >= tier.min) ?? tiers[0];
}

export function tierProgress(rating: number, tiers: ArenaTier[]) {
  const tier = arenaTierFor(rating, tiers);
  const next = tiers.find((candidate) => candidate.min > rating) ?? null;
  if (!next) return { tier, next: null, percent: 100, remaining: 0 };
  const span = next.min - tier.min;
  return {
    tier,
    next,
    percent: Math.min(100, Math.max(0, ((rating - tier.min) / span) * 100)),
    remaining: next.min - rating,
  };
}

/* ---------- Duelo: prévia e resolução (puras) ---------- */

export type DuelPreview = {
  myRating: number;
  opponentRating: number;
  matches: number;
  chance: number;
  k: number;
  winDelta: number;
  lossDelta: number;
  balanceBonus: number;
  reasons: string[];
};

const fmt = (value: number, digits = 3) => value.toFixed(digits).replace(".", ",");

export function previewDuel(myRating: number, opponentRating: number, matches: number): DuelPreview {
  const deltas = ratingDeltas(myRating, opponentRating, matches);
  const bonus = balanceBonus(deltas.expected);
  return {
    myRating,
    opponentRating,
    matches,
    chance: deltas.expected,
    k: deltas.k,
    winDelta: deltas.win,
    lossDelta: deltas.loss,
    balanceBonus: bonus,
    reasons: [
      `Expectativa: 1 / (1 + 10^((${opponentRating} − ${myRating}) / 400)) = ${fmt(deltas.expected * 100, 1)}%.`,
      `K = ${deltas.k} (${matches < ELO.newMatches ? `partida ${matches + 1} de ${ELO.newMatches} com K maior` : `depois das ${ELO.newMatches} primeiras partidas`}).`,
      `Vitória: ${deltas.k} × (1 − ${fmt(deltas.expected)}) = +${deltas.win}. Derrota: ${deltas.k} × (0 − ${fmt(deltas.expected)}) = ${deltas.loss}.`,
      `Bônus de equilíbrio: ${BALANCE_BONUS_MAX} × 4 × ${fmt(deltas.expected)} × (1 − ${fmt(deltas.expected)}) = +${bonus} XP.`,
    ],
  };
}

export type DuelOutcome = {
  draw: number;
  won: boolean;
  before: number;
  after: number;
  delta: number;
  score: string;
  reasons: string[];
};

/**
 * Resolve o duelo. A semente junta quem joga, contra quem, o nº da partida
 * e a semana: repetir a mesma partida não "rerola" o resultado.
 */
export function resolveDuel(preview: DuelPreview, seed: { player: string; opponent: string; week: string }): DuelOutcome {
  const rng = rngFor(seed.player, "arena", preview.matches, "duel", seed.opponent, seed.week);
  const draw = rng.next();
  const won = draw < preview.chance;
  const { after, delta } = updateRating(preview.myRating, preview.opponentRating, preview.matches, won);
  const loserGames = rng.int(0, 2); // melhor de cinco: quem vence fecha em 3
  return {
    draw,
    won,
    before: preview.myRating,
    after,
    delta,
    score: won ? `3 × ${loserGames}` : `${loserGames} × 3`,
    reasons: [
      `Sorteio determinístico: ${fmt(draw)} ${won ? "<" : "≥"} ${fmt(preview.chance)} → ${won ? "vitória" : "derrota"}.`,
      `Rating: ${preview.myRating} ${delta >= 0 ? "+" : "−"} ${Math.abs(delta)} = ${after}.`,
    ],
  };
}
