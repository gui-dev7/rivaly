/**
 * domain.ts — tipos compartilhados entre servidor e cliente.
 * Os tipos de dados vêm dos schemas (z.infer); os de resultado vêm do domínio.
 */

import type { z } from "zod";
import type {
  AchievementSchema,
  CatalogSchema,
  ClanSchema,
  DnaSchema,
  EmblemSchema,
  FallbackGameSchema,
  GameSchema,
  MatchRequest,
  PlayerSchema,
  ProfileSchema,
  ArenaMatchSchema,
} from "@/lib/validation/schemas";

export type Catalog = z.infer<typeof CatalogSchema>;
export type Game = z.infer<typeof GameSchema>;
export type Player = z.infer<typeof PlayerSchema>;
export type Clan = z.infer<typeof ClanSchema>;
export type Emblem = z.infer<typeof EmblemSchema>;
export type Achievement = z.infer<typeof AchievementSchema>;
export type Dna = z.infer<typeof DnaSchema>;
export type FallbackGame = z.infer<typeof FallbackGameSchema>;
export type MatchRequestInput = z.infer<typeof MatchRequest>;
export type Profile = z.infer<typeof ProfileSchema>;
export type ArenaMatch = z.infer<typeof ArenaMatchSchema>;

export type Option = { id: string; label: string; hint?: string };

/* ---------- Compatibilidade ---------- */

/** A "busca" do motor: o que se procura num parceiro. */
export type Criteria = {
  gameId: string | null;
  rank: string | "any";
  schedule: string | "any";
  playstyle: string | "any";
  role: string | "any";
  voiceChat: boolean | "any";
};

/** O que o motor sabe de quem busca (para função e idioma). */
export type Seeker = { roles: string[]; languages: string[] };

export type FactorKey = "game" | "rank" | "schedule" | "playstyle" | "role" | "communication" | "reputation";

export type FactorResult = { score: number; reason: string; positive: boolean };

export type BreakdownPart = FactorResult & {
  key: FactorKey;
  label: string;
  weight: number;
  earned: number;
  lost: number;
};

export type Tier = { id: "excellent" | "great" | "good" | "low"; min: number; label: string };

export type CompatibilityResult = {
  total: number;
  tier: Tier;
  breakdown: BreakdownPart[];
  highlights: BreakdownPart[];
  deductions: BreakdownPart[];
};

/** Os dados de referência que o domínio precisa para calcular. */
export type DomainData = {
  catalog: Catalog;
  games: Game[];
};

/* ---------- Comunidade ---------- */

export type Reason = { ok: boolean; text: string; points?: number };

export type Decision = {
  decision: "accepted" | "declined";
  reasons: Reason[];
  score: number;
  threshold: number;
  summary: string;
};

export type ArenaTier = { id: string; label: string; min: number };

/* ---------- DTOs da API ---------- */

export type DataSource = "rawg" | "local" | "seed";

export type ApiMeta = {
  source: DataSource;
  total?: number;
  page?: number;
  pageSize?: number;
  generatedAt?: string;
  week?: string;
};

export type ApiSuccess<T> = { data: T; meta: ApiMeta };
export type ApiError = { error: { code: string; message: string } };

export type GameSummary = {
  slug: string;
  name: string;
  released: string | null;
  rating: number | null;
  metacritic: number | null;
  genres: string[];
  platforms: string[];
  image: string | null;
  /** Arte de reserva quando não há imagem (catálogo local). */
  art?: { hue: number; glyph: string };
  /** Id do domínio quando o jogo tem squads na RIVALY. */
  squadGameId?: string | null;
};

export type GameDetail = GameSummary & {
  description: string;
  developers: string[];
  playtime: number | null;
  website: string | null;
};

export type PlayerSummary = {
  handle: string;
  nickname: string;
  region: string;
  rank: string;
  playstyle: string;
  roles: string[];
  games: string[];
  schedules: string[];
  languages: string[];
  voiceChat: boolean;
  reputation: number;
  matches: number;
  rating: number;
  tier: ArenaTier;
  clanTag: string | null;
  compatibility?: number;
};

export type PlayerDetail = PlayerSummary & {
  bio: string;
  ratingBreakdown: { label: string; value: number }[];
  compatibilityResult?: CompatibilityResult;
  clan: { tag: string; name: string; role: "leader" | "officer" | "member" } | null;
};

export type ClanMember = { handle: string; nickname: string; role: "leader" | "officer" | "member"; rating: number; rank: string };

export type ClanSummary = {
  id: string;
  tag: string;
  name: string;
  emblem: Emblem;
  focusGames: string[];
  playstyle: string;
  region: string;
  languages: string[];
  minRank: string;
  minReputation: number;
  policy: "open" | "application" | "invite";
  motto: string;
  members: number;
  capacity: number;
  top3Rating: number;
  weekPoints: number;
  level: number;
  compatibility?: number;
};

export type ClanDetail = ClanSummary & {
  roster: ClanMember[];
  averageRating: number;
  compatibilityFactors?: { key: string; label: string; weight: number; earned: number }[];
};

export type RankingRow = {
  position: number;
  id: string;
  name: string;
  handle?: string;
  tag?: string;
  rating: number;
  tier?: ArenaTier;
  points: number;
  wins: number;
  losses?: number;
  members?: number;
  clanTag?: string | null;
};

export type MatchResult = {
  player: PlayerSummary;
  result: CompatibilityResult;
};
