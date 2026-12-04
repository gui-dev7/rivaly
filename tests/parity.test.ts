/**
 * Paridade com a Fase 3 (tag v3.0.0), com valores congelados.
 *
 * Estes números foram gerados comparando, entrada por entrada, o domínio
 * novo (TypeScript) com o código antigo da V3 (JavaScript) — 495 cálculos
 * de compatibilidade fator a fator, a ordem do Squad Finder, XP em toda a
 * faixa 0–60.000, Elo, RNG, temporada, candidaturas e DNA. Depois que a
 * paridade passou, o código antigo saiu do repositório e ficaram só os
 * resultados esperados (tests/fixtures/parity.json).
 */
import { describe, expect, test } from "vitest";
import fixtures from "./fixtures/parity.json";
import playersJson from "@/data/players.json";
import clansJson from "@/data/clans.json";
import { levelFromXp } from "@/lib/domain/xp";
import { balanceBonus, expectedScore, ratingDeltas } from "@/lib/domain/elo";
import { rngFor } from "@/lib/domain/rng";
import { calculateCompatibility, findMatches } from "@/lib/domain/compatibility";
import { clanRoster, decideApplication, seededRating } from "@/lib/domain/community";
import { DOMAIN, dnaEngine } from "@/lib/reference";
import type { Clan, Criteria, Player } from "@/types/domain";

const players = playersJson as Player[];
const clans = clansJson as Clan[];

const CRITERIA: Criteria[] = [
  { gameId: "valorant", rank: "Diamond", schedule: "night", playstyle: "competitive", role: "any", voiceChat: true },
  { gameId: "lol", rank: "Gold", schedule: "afternoon", playstyle: "casual", role: "support", voiceChat: false },
  { gameId: "minecraft", rank: "any", schedule: "any", playstyle: "any", role: "any", voiceChat: "any" },
  { gameId: null, rank: "Elite", schedule: "morning", playstyle: "hardcore", role: "sniper", voiceChat: true },
  { gameId: "age4", rank: "Unranked", schedule: "latenight", playstyle: "balanced", role: "leader", voiceChat: "any" },
];
const SEEKERS = [null, { roles: ["support"], languages: ["pt"] }, { roles: ["leader", "entry"], languages: ["ja"] }];

describe("paridade com a V3", () => {
  test("nível a partir do XP (Bhaskara)", () => {
    for (const [value, level] of fixtures.levels) expect(levelFromXp(value)).toBe(level);
  });

  test("Elo: ganho, perda e bônus de equilíbrio", () => {
    for (const [a, b, m, win, loss, bonus] of fixtures.elo) {
      const deltas = ratingDeltas(a, b, m);
      // "+ 0" troca -0 por 0: o JSON não guarda o sinal do zero (a V3 também devolve -0).
      expect([deltas.win + 0, deltas.loss + 0, balanceBonus(expectedScore(a, b))]).toEqual([win, loss, bonus]);
    }
  });

  test("RNG semeado: mesmas sequências", () => {
    const seeds = [["a"], ["nova", "p03", 2, "duel", "2026-W49"], ["clan", 7]];
    seeds.forEach((parts, index) => {
      const r = rngFor(...parts);
      expect(Array.from({ length: 5 }, () => r.next())).toEqual(fixtures.rng[index]);
    });
  });

  test("compatibilidade: 495 notas e a ordem do Squad Finder", () => {
    const totals: number[] = [];
    for (const criteria of CRITERIA) {
      for (const seeker of SEEKERS) {
        for (const player of players) totals.push(calculateCompatibility(player, criteria, seeker, DOMAIN).total);
      }
    }
    expect(totals).toEqual(fixtures.compatibilityTotals);
    CRITERIA.forEach((criteria, index) => {
      expect(findMatches(players, criteria, SEEKERS[1], DOMAIN, { limit: 8 }).map((m) => m.player.id)).toEqual(fixtures.matchOrder[index]);
    });
  });

  test("rating semeado dos 33 jogadores", () => {
    for (const [handle, rating] of fixtures.ratings) {
      const player = players.find((p) => p.handle === handle)!;
      expect(seededRating(player, DOMAIN).rating).toBe(rating);
    }
  });

  test("decisões de candidatura", () => {
    for (const [tag, reputation, compatibility, decision, score] of fixtures.applications as [string, number, number, string, number][]) {
      const clan = clans.find((c) => c.tag === tag)!;
      const result = decideApplication(
        {
          clan,
          profile: { nick: "Nova", rank: "Platinum", playstyle: "competitive" },
          reputation,
          compatibility,
          rosterSize: clanRoster(clan, players).length,
          message: `Quero entrar no ${clan.tag}`,
          userGames: ["valorant"],
          week: "2026-W49",
        },
        DOMAIN,
      );
      expect([result.decision, result.score]).toEqual([decision, score]);
    }
  });

  test("DNA Gamer: notas e arquétipo", () => {
    for (const [answers, archetypeId, scores] of fixtures.dna as [Record<string, string>, string, Record<string, number>][]) {
      const result = dnaEngine.build(answers);
      expect(result.archetypeId).toBe(archetypeId);
      expect(result.scores).toEqual(scores);
    }
  });
});
