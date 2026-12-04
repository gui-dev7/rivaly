/**
 * profile.ts — operações puras sobre o perfil local.
 *
 * Toda mudança devolve um perfil NOVO (nada é mutado), e o XP segue as
 * regras de catalog.xpRules. Recompensas "uma vez só" (criar o Passaporte,
 * concluir o DNA, entrar num clã...) ficam marcadas em profile.rewards,
 * então repetir a ação não "farma" XP.
 */

import { progressSnapshot } from "@/lib/domain/achievements";
import { ELO, resolveDuel, previewDuel, type DuelOutcome, type DuelPreview } from "@/lib/domain/elo";
import { currentWeekKey } from "@/lib/domain/rng";
import { achievements, catalog } from "@/lib/reference";
import type { ArenaMatch, Profile } from "@/types/domain";

type XpRule = keyof typeof catalog.xpRules;

/** Soma XP de uma regra. Com `once`, só conta na primeira vez daquela chave. */
export function grantXp(profile: Profile, rule: XpRule | string, { once, multiplier = 1 }: { once?: string; multiplier?: number } = {}): Profile {
  const amount = (catalog.xpRules[rule]?.amount ?? 0) * multiplier;
  if (once && profile.rewards.includes(once)) return profile;
  return {
    ...profile,
    xp: profile.xp + Math.round(amount),
    rewards: once ? [...profile.rewards, once].slice(-400) : profile.rewards,
  };
}

export type NewProfileInput = Pick<Profile, "nick" | "mainGame" | "games" | "roles" | "playstyle" | "schedules" | "rank" | "languages" | "voiceChat" | "bio">;

export function createProfile(input: NewProfileInput, now: Date = new Date()): Profile {
  const base: Profile = {
    ...input,
    nick: input.nick.trim(),
    bio: input.bio.trim(),
    createdAt: now.toISOString(),
    dna: null,
    library: [],
    savedPartners: [],
    arena: { rating: ELO.start, peak: ELO.start, matches: 0, wins: 0, losses: 0, history: [] },
    clan: null,
    applications: [],
    xp: 0,
    rewards: [],
    stats: { squadSearches: 0, bestMatch: 0 },
  };
  return grantXp(base, "createPassport", { once: "createPassport" });
}

/** Atualiza os dados editáveis do Passaporte (mantém progresso e histórico). */
export function updateProfile(profile: Profile, input: NewProfileInput): Profile {
  return grantXp({ ...profile, ...input, nick: input.nick.trim(), bio: input.bio.trim() }, "updateProfile", { once: "updateProfile" });
}

/** Perfil completo de demonstração (para o vídeo e para avaliar rápido). */
export function demoProfile(now: Date = new Date()): Profile {
  const profile = createProfile(
    {
      nick: "Nova_7",
      mainGame: "valorant",
      games: ["valorant", "cs2", "rocket-league", "minecraft"],
      roles: ["support", "flex"],
      playstyle: "competitive",
      schedules: ["night", "evening"],
      rank: "Diamond",
      languages: ["pt", "en"],
      voiceChat: true,
      bio: "Suporte que joga à noite e faz as chamadas quando o time trava.",
    },
    now,
  );
  return {
    ...profile,
    xp: 2400,
    library: [
      { slug: "valorant", name: "Valorant", image: "/assets/covers/valorant.webp", addedAt: now.toISOString() },
      { slug: "minecraft", name: "Minecraft", image: "/assets/covers/minecraft.webp", addedAt: now.toISOString() },
    ],
    stats: { squadSearches: 1, bestMatch: 0 },
    rewards: [...profile.rewards, "squadSearch", "addGame:valorant", "addGame:minecraft"],
  };
}

/* ---------- Biblioteca ---------- */

export function addToLibrary(profile: Profile, game: { slug: string; name: string; image: string | null }, now: Date = new Date()): Profile {
  if (profile.library.some((entry) => entry.slug === game.slug)) return profile;
  const next = { ...profile, library: [{ ...game, addedAt: now.toISOString() }, ...profile.library].slice(0, 200) };
  return grantXp(next, "addGame", { once: `addGame:${game.slug}` });
}

export const removeFromLibrary = (profile: Profile, slug: string): Profile => ({
  ...profile,
  library: profile.library.filter((entry) => entry.slug !== slug),
});

/* ---------- Squads ---------- */

export function recordSearch(profile: Profile, bestTotal: number, gameId: string | null): Profile {
  let next: Profile = {
    ...profile,
    stats: { squadSearches: profile.stats.squadSearches + 1, bestMatch: Math.max(profile.stats.bestMatch, bestTotal) },
  };
  next = grantXp(next, "squadSearch", { once: `squadSearch:${gameId ?? "any"}` });
  if (bestTotal >= 90) next = grantXp(next, "perfectMatch", { once: "perfectMatch" });
  return next;
}

export function toggleSavedPartner(profile: Profile, handle: string): Profile {
  if (profile.savedPartners.includes(handle)) {
    return { ...profile, savedPartners: profile.savedPartners.filter((item) => item !== handle) };
  }
  const next = { ...profile, savedPartners: [...profile.savedPartners, handle].slice(-40) };
  return grantXp(next, "saveTeammate", { once: `saveTeammate:${handle}` });
}

/* ---------- Arena ---------- */

export function duelPreviewFor(profile: Profile, opponentRating: number): DuelPreview {
  return previewDuel(profile.arena.rating, opponentRating, profile.arena.matches);
}

/** Resolve o duelo (determinístico) e aplica rating, histórico e XP. */
export function playDuel(
  profile: Profile,
  opponent: { handle: string; name: string; rating: number },
  now: Date = new Date(),
): { profile: Profile; preview: DuelPreview; outcome: DuelOutcome } {
  const preview = duelPreviewFor(profile, opponent.rating);
  const outcome = resolveDuel(preview, { player: profile.nick.toLowerCase(), opponent: opponent.handle, week: currentWeekKey(now) });
  const match: ArenaMatch = {
    id: `m${profile.arena.matches + 1}-${opponent.handle}`,
    at: now.toISOString(),
    opponent,
    before: outcome.before,
    after: outcome.after,
    delta: outcome.delta,
    expected: preview.chance,
    k: preview.k,
    draw: outcome.draw,
    won: outcome.won,
    score: outcome.score,
    balanceBonus: preview.balanceBonus,
  };
  let next: Profile = {
    ...profile,
    arena: {
      rating: outcome.after,
      peak: Math.max(profile.arena.peak, outcome.after),
      matches: profile.arena.matches + 1,
      wins: profile.arena.wins + (outcome.won ? 1 : 0),
      losses: profile.arena.losses + (outcome.won ? 0 : 1),
      history: [match, ...profile.arena.history].slice(0, 30),
    },
  };
  next = grantXp(next, outcome.won ? "arenaWin" : "arenaMatch");
  if (preview.balanceBonus > 0) next = grantXp(next, "arenaBalance", { multiplier: preview.balanceBonus });
  return { profile: next, preview, outcome };
}

/* ---------- Clã ---------- */

export function recordApplication(
  profile: Profile,
  tag: string,
  decision: { decision: "accepted" | "declined"; summary: string },
  via: "open" | "application",
  now: Date = new Date(),
): Profile {
  let next: Profile = {
    ...profile,
    applications: [{ tag, at: now.toISOString(), decision: decision.decision, summary: decision.summary }, ...profile.applications].slice(0, 20),
  };
  if (decision.decision === "accepted") {
    next = { ...next, clan: { tag, joinedAt: now.toISOString(), via } };
    next = grantXp(next, "joinClan", { once: `joinClan:${tag}` });
  }
  return next;
}

export const leaveClan = (profile: Profile): Profile => ({ ...profile, clan: null });

/* ---------- DNA ---------- */

export function setDna(profile: Profile, dna: NonNullable<Profile["dna"]>): Profile {
  return grantXp({ ...profile, dna }, "completeDna", { once: "completeDna" });
}

/**
 * Recompensas que dependem do estado: Passaporte 100% (200 XP, uma vez) e
 * 40 XP por conquista desbloqueada (uma vez cada). XP pode destravar outra
 * conquista (Nível 5), então repete até estabilizar (no máximo 5 passadas).
 */
export function settleRewards(profile: Profile): { profile: Profile; newlyUnlocked: string[] } {
  let current = profile;
  const newlyUnlocked: string[] = [];
  for (let pass = 0; pass < 5; pass += 1) {
    const snapshot = progressSnapshot(current, achievements);
    let next = current;
    if (snapshot.completion >= 100) next = grantXp(next, "completeProfile", { once: "completeProfile" });
    for (const achievement of snapshot.unlocked) {
      const key = `achievement:${achievement.id}`;
      if (!next.rewards.includes(key)) {
        next = grantXp(next, "achievement", { once: key });
        newlyUnlocked.push(achievement.id);
      }
    }
    if (next === current) break;
    current = next;
  }
  return { profile: current, newlyUnlocked };
}

/** Campos do perfil que o servidor usa para calcular compatibilidade (query string). */
export function profileQuery(profile: Profile | null): string {
  if (!profile) return "";
  const params = new URLSearchParams();
  if (profile.mainGame) params.set("game", profile.mainGame);
  if (profile.rank !== "Unranked") params.set("rank", profile.rank);
  if (profile.schedules[0]) params.set("schedule", profile.schedules[0]);
  params.set("playstyle", profile.playstyle);
  if (profile.roles.length) params.set("roles", profile.roles.join(","));
  if (profile.languages.length) params.set("langs", profile.languages.join(","));
  params.set("voice", String(profile.voiceChat));
  return params.toString();
}
