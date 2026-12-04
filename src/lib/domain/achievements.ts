/**
 * achievements.ts — progresso do Passaporte: completude, reputação e conquistas.
 *
 * Completude (0–100): campos preenchidos, cada um com um peso.
 * Reputação (0–100), aditiva e ganha com atividade (V3, sem a parte de
 * jogos zerados, que a Fase 4 não registra):
 *     50 + 2 × nível + 1,5 × conquistas + 1 × parceiros salvos + 0,12 × completude
 * Conquistas: as 15 da V3 que fazem sentido no escopo da Fase 4.
 */

import type { Achievement, Profile } from "@/types/domain";
import { levelFromXp } from "./xp";

type ProfileForProgress = Pick<
  Profile,
  "nick" | "mainGame" | "games" | "roles" | "playstyle" | "schedules" | "rank" | "languages" | "bio" | "dna" | "library" | "savedPartners" | "arena" | "clan" | "xp" | "stats"
>;

/* ---------- Completude ---------- */

export const COMPLETION_FIELDS: { key: string; label: string; weight: number; filled: (p: ProfileForProgress) => boolean }[] = [
  { key: "nick", label: "Apelido", weight: 10, filled: (p) => p.nick.trim().length >= 3 },
  { key: "dna", label: "DNA Gamer", weight: 20, filled: (p) => Boolean(p.dna) },
  { key: "mainGame", label: "Jogo principal", weight: 12, filled: (p) => Boolean(p.mainGame) },
  { key: "games", label: "Jogos", weight: 10, filled: (p) => p.games.length > 0 },
  { key: "playstyle", label: "Estilo de jogo", weight: 10, filled: (p) => Boolean(p.playstyle) },
  { key: "schedules", label: "Horários", weight: 10, filled: (p) => p.schedules.length > 0 },
  { key: "roles", label: "Funções", weight: 10, filled: (p) => p.roles.length > 0 },
  { key: "languages", label: "Idiomas", weight: 5, filled: (p) => p.languages.length > 0 },
  { key: "rank", label: "Rank", weight: 9, filled: (p) => p.rank !== "Unranked" },
  { key: "bio", label: "Bio", weight: 4, filled: (p) => p.bio.trim().length >= 12 },
];

export function profileCompletion(profile: ProfileForProgress): number {
  const total = COMPLETION_FIELDS.reduce((sum, field) => sum + field.weight, 0);
  const earned = COMPLETION_FIELDS.reduce((sum, field) => sum + (field.filled(profile) ? field.weight : 0), 0);
  return Math.round((earned / total) * 100);
}

export const missingFields = (profile: ProfileForProgress) =>
  COMPLETION_FIELDS.filter((field) => !field.filled(profile)).map((field) => field.label);

/* ---------- Conquistas ---------- */

type Context = { profile: ProfileForProgress; level: number; completion: number; reputation: number };

const CHECKS: Record<string, (ctx: Context) => boolean> = {
  "first-step": () => true,
  "identity-found": (ctx) => Boolean(ctx.profile.dna),
  "game-on": (ctx) => ctx.profile.library.length >= 1,
  "shelf-builder": (ctx) => ctx.profile.library.length >= 5,
  collector: (ctx) => ctx.profile.library.length >= 10,
  "squad-up": (ctx) => ctx.profile.stats.squadSearches >= 1,
  "perfect-match": (ctx) => ctx.profile.stats.bestMatch >= 90,
  "full-roster": (ctx) => ctx.profile.savedPartners.length >= 5,
  "complete-profile": (ctx) => ctx.completion >= 100,
  "level-5": (ctx) => ctx.level >= 5,
  "level-10": (ctx) => ctx.level >= 10,
  "well-regarded": (ctx) => ctx.reputation >= 80,
  recruit: (ctx) => Boolean(ctx.profile.clan),
  "arena-first-win": (ctx) => ctx.profile.arena.wins >= 1,
  "arena-legend": (ctx) => ctx.profile.arena.rating >= 1700,
};

/* ---------- Reputação ---------- */

export function calculateReputation(level: number, unlocked: number, savedPartners: number, completion: number): number {
  const raw = 50 + level * 2 + unlocked * 1.5 + savedPartners * 1 + completion * 0.12;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

/**
 * Resumo completo do progresso. A reputação depende das conquistas e uma
 * conquista depende da reputação ("Bem-visto"), então o cálculo roda até
 * estabilizar (no máximo 3 passadas; na prática, 2).
 */
export function progressSnapshot(profile: ProfileForProgress, achievements: Achievement[]) {
  const level = levelFromXp(profile.xp);
  const completion = profileCompletion(profile);
  let reputation = calculateReputation(level, 0, profile.savedPartners.length, completion);
  let unlocked: Achievement[] = [];

  for (let pass = 0; pass < 3; pass += 1) {
    const ctx: Context = { profile, level, completion, reputation };
    const next = achievements.filter((achievement) => CHECKS[achievement.id]?.(ctx) ?? false);
    const nextReputation = calculateReputation(level, next.length, profile.savedPartners.length, completion);
    const stable = next.length === unlocked.length && nextReputation === reputation;
    unlocked = next;
    reputation = nextReputation;
    if (stable) break;
  }

  return {
    level,
    completion,
    reputation,
    unlocked,
    locked: achievements.filter((achievement) => !unlocked.includes(achievement)),
  };
}

export const ACHIEVEMENT_IDS = Object.keys(CHECKS);
