/**
 * schemas.ts — validação compartilhada (zod).
 *
 * Três famílias:
 *   1. SEMENTE: valida os JSON de src/data quando o servidor os carrega.
 *      JSON quebrado falha cedo, com mensagem clara.
 *   2. ENTRADA DA API: query strings e corpos dos Route Handlers. Tipos,
 *      limites e allowlists; o que não passar vira 400 em PT-BR.
 *   3. PERFIL LOCAL: o que o navegador guarda no LocalStorage, revalidado
 *      a cada leitura (dado corrompido ou adulterado cai no padrão).
 * Os tipos do TypeScript saem daqui (z.infer), então tipo e validação
 * nunca divergem.
 */

import { z } from "zod";
import catalogJson from "@/data/catalog.json";

// Mensagens padrão do zod em português do Brasil (as personalizadas abaixo têm prioridade).
z.config(z.locales.ptBR());

/* ============================================================
   IDS CONHECIDOS (allowlists)
   ============================================================ */

const ids = (list: { id: string }[]) => list.map((item) => item.id) as [string, ...string[]];

export const RANK_IDS = ids(catalogJson.rankLadder);
export const SCHEDULE_IDS = ids(catalogJson.schedules);
export const PLAYSTYLE_IDS = ids(catalogJson.playstyles);
export const ROLE_IDS = ids(catalogJson.roles);
export const LANGUAGE_IDS = ids(catalogJson.languages);
export const PLATFORM_IDS = ids(catalogJson.platforms);

export const RankId = z.enum(RANK_IDS);
export const ScheduleId = z.enum(SCHEDULE_IDS);
export const PlaystyleId = z.enum(PLAYSTYLE_IDS);
export const RoleId = z.enum(ROLE_IDS);
export const LanguageId = z.enum(LANGUAGE_IDS);
export const PlatformId = z.enum(PLATFORM_IDS);

/** Ids de jogo do domínio ("valorant", "cs2"...): minúsculas, números e hífen. */
export const GameId = z.string().regex(/^[a-z0-9-]{2,40}$/, "Jogo inválido.");
/** Slugs da RAWG seguem a mesma forma, um pouco mais longos. */
export const Slug = z.string().trim().toLowerCase().regex(/^[a-z0-9-]{1,100}$/, "Endereço de jogo inválido.");

/* ============================================================
   1. SEMENTE
   ============================================================ */

const Option = z.object({ id: z.string(), label: z.string(), hint: z.string().optional() });

export const CatalogSchema = z.object({
  platforms: z.array(Option),
  genres: z.array(Option),
  rankLadder: z.array(Option),
  schedules: z.array(Option),
  playstyles: z.array(Option),
  roles: z.array(Option),
  complementaryRoles: z.record(z.string(), z.array(z.string())),
  languages: z.array(Option),
  regions: z.array(Option),
  arenaTiers: z.array(z.object({ id: z.string(), label: z.string(), min: z.number() })),
  rarities: z.record(z.string(), z.object({ label: z.string(), weight: z.number() })),
  xpRules: z.record(z.string(), z.object({ amount: z.number(), label: z.string() })),
  clanCapacity: z.number().int().positive(),
  clanPolicies: z.record(z.string(), z.object({ label: z.string(), hint: z.string() })),
});

export const GameSchema = z.object({
  id: GameId,
  title: z.string().min(1),
  genre: z.array(z.string()).min(1),
  platform: z.array(PlatformId).min(1),
  hue: z.number().min(0).max(360),
  glyph: z.string().min(1).max(3),
  year: z.number().int(),
  competitive: z.boolean(),
  rawgSlug: Slug,
  cover: z.string().startsWith("/assets/").nullable(),
});

export const PlayerSchema = z.object({
  id: z.string().regex(/^p\d{2}$/),
  nickname: z.string().min(1),
  handle: z.string().regex(/^[a-z0-9-]+$/),
  region: z.string(),
  games: z.array(GameId).min(1),
  rank: RankId,
  schedules: z.array(ScheduleId).min(1),
  playstyle: PlaystyleId,
  roles: z.array(RoleId),
  voiceChat: z.boolean(),
  languages: z.array(LanguageId).min(1),
  reputation: z.number().min(0).max(100),
  matches: z.number().int().min(0),
  bio: z.string(),
});

export const EmblemSchema = z.object({ shape: z.string(), pattern: z.string(), palette: z.string() });

export const ClanSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  tag: z.string().regex(/^[A-Z0-9]{2,4}$/),
  emblem: EmblemSchema,
  focusGames: z.array(GameId).min(1),
  playstyle: PlaystyleId,
  region: z.string(),
  languages: z.array(LanguageId),
  minRank: RankId,
  minReputation: z.number().min(0).max(100),
  policy: z.enum(["open", "application", "invite"]),
  leaderId: z.string(),
  officers: z.array(z.string()),
  members: z.array(z.string()),
  motto: z.string(),
  seeded: z.boolean().optional(),
});

export const SquadGameSchema = z.object({ gameId: GameId, rawgSlug: Slug });

export const AchievementSchema = z.object({
  id: z.string(),
  name: z.string(),
  rarity: z.enum(["common", "uncommon", "rare", "epic", "legendary"]),
  icon: z.string(),
  xp: z.number(),
  description: z.string(),
  hint: z.string(),
});

export const DnaSchema = z.object({
  attributes: z.array(z.object({ id: z.string(), label: z.string(), color: z.string(), description: z.string() })),
  questions: z.array(
    z.object({
      id: z.string(),
      prompt: z.string(),
      options: z.array(z.object({ id: z.string(), label: z.string(), weights: z.record(z.string(), z.number()) })),
    }),
  ),
  archetypes: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      primary: z.string(),
      secondary: z.string().nullable().optional(),
      tagline: z.string(),
      description: z.string(),
      traits: z.array(z.string()),
      roles: z.array(z.string()),
      accent: z.string().optional(),
    }),
  ),
});

export const RoadmapSchema = z.array(
  z.object({ title: z.string(), text: z.string(), status: z.enum(["next", "exploring"]) }),
);

export const FallbackGameSchema = z.object({
  slug: Slug,
  gameId: GameId,
  name: z.string(),
  released: z.string(),
  rating: z.number().nullable(),
  metacritic: z.number().nullable(),
  genres: z.array(z.string()),
  platforms: z.array(z.string()),
  image: z.string().nullable(),
  hue: z.number(),
  glyph: z.string(),
  description: z.string(),
});

/* ============================================================
   2. ENTRADA DA API
   ============================================================ */

/** Inteiro vindo de query string ("3"), com limites. */
const intParam = (min: number, max: number, fallback: number) =>
  z.coerce
    .number({ message: "Use um número." })
    .int("Use um número inteiro.")
    .min(min, `Use um número a partir de ${min}.`)
    .max(max, `Use um número até ${max}.`)
    .default(fallback);

/** Parâmetro opcional: string vazia conta como ausente. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === "" || value === null ? undefined : value), schema.optional());

export const GamesQuery = z.object({
  search: optional(
    z.string().trim().max(60, "A busca pode ter no máximo 60 caracteres.").regex(/^[\p{L}\p{N} .:'&+-]*$/u, "Use só letras, números e pontuação simples na busca."),
  ),
  page: intParam(1, 50, 1),
  pageSize: intParam(1, 20, 12),
  genre: optional(z.string().regex(/^[a-z0-9-]{2,30}$/, "Gênero inválido.")),
  platform: optional(PlatformId),
  sort: z.enum(["popular", "rating", "released"]).default("popular"),
  simulate: optional(z.enum(["slow", "error"])),
});

/** O "perfil" que acompanha buscas de compatibilidade. Tudo opcional. */
export const ProfileQuery = z.object({
  game: optional(GameId),
  rank: optional(RankId),
  schedule: optional(ScheduleId),
  playstyle: optional(PlaystyleId),
  roles: optional(z.string().max(80).transform((value) => value.split(",").filter(Boolean)).pipe(z.array(RoleId).max(6))),
  langs: optional(z.string().max(40).transform((value) => value.split(",").filter(Boolean)).pipe(z.array(LanguageId).max(6))),
  voice: optional(z.enum(["true", "false"]).transform((value) => value === "true")),
});

export const PlayersQuery = ProfileQuery.extend({
  game: optional(GameId),
  search: optional(z.string().trim().max(30, "A busca pode ter no máximo 30 caracteres.").regex(/^[\p{L}\p{N} _-]*$/u, "Use só letras e números na busca.")),
  limit: intParam(1, 40, 40),
  simulate: optional(z.enum(["slow", "error"])),
});

export const RankingQuery = z.object({
  tab: z.enum(["players", "clans"]).default("players"),
  game: optional(GameId),
  limit: intParam(1, 50, 50),
  simulate: optional(z.enum(["slow", "error"])),
});

export const ClansQuery = ProfileQuery.extend({
  search: optional(z.string().trim().max(30, "A busca pode ter no máximo 30 caracteres.").regex(/^[\p{L}\p{N} \[\]-]*$/u, "Use só letras e números na busca.")),
  focus: optional(GameId),
  policy: optional(z.enum(["open", "application", "invite"])),
  simulate: optional(z.enum(["slow", "error"])),
});

export const Nick = z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,24}$/, "Apelido inválido.");
export const Tag = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{2,4}$/, "Tag de clã inválida.");

/** Corpo do POST /api/squads/match. */
export const MatchRequest = z.object({
  game: GameId.nullable().default(null),
  rank: z.union([RankId, z.literal("any")]).default("any"),
  schedule: z.union([ScheduleId, z.literal("any")]).default("any"),
  playstyle: z.union([PlaystyleId, z.literal("any")]).default("any"),
  role: z.union([RoleId, z.literal("any")]).default("any"),
  voiceChat: z.union([z.boolean(), z.literal("any")]).default("any"),
  language: z.union([LanguageId, z.literal("any")]).default("any"),
  myRoles: z.array(RoleId).max(6).default([]),
  myLanguages: z.array(LanguageId).max(6).default([]),
  limit: z.number().int().min(1).max(12).default(8),
});

/* ============================================================
   3. PERFIL LOCAL (LocalStorage)
   ============================================================ */

export const NICK_PATTERN = /^[\p{L}\p{N}_ -]{3,18}$/u;
const NO_TAGS = /^[^<>]*$/;

/** O formulário do Passaporte, com mensagens que dizem como resolver. */
export const ProfileFormSchema = z.object({
  nick: z
    .string()
    .trim()
    .min(3, "Use pelo menos 3 caracteres no apelido.")
    .max(18, "Use no máximo 18 caracteres no apelido.")
    .regex(NICK_PATTERN, "Use só letras, números, espaço, hífen ou sublinhado. Ex.: Nova_7."),
  mainGame: z.string({ message: "Escolha o seu jogo principal." }).pipe(GameId),
  games: z.array(GameId).max(12, "Escolha no máximo 12 jogos."),
  roles: z.array(RoleId).min(1, "Escolha pelo menos uma função.").max(3, "Escolha no máximo 3 funções."),
  playstyle: PlaystyleId,
  schedules: z.array(ScheduleId).min(1, "Escolha pelo menos um horário em que você joga."),
  rank: RankId,
  languages: z.array(LanguageId).min(1, "Escolha pelo menos um idioma."),
  voiceChat: z.boolean(),
  bio: z.string().trim().max(160, "Use no máximo 160 caracteres na bio.").regex(NO_TAGS, "Use só texto: os sinais < e > não são aceitos."),
});

export const ApplicationMessage = z
  .string()
  .trim()
  .max(280, "A mensagem pode ter no máximo 280 caracteres.")
  .regex(NO_TAGS, "Use só texto: os sinais < e > não são aceitos.");

export const ArenaMatchSchema = z.object({
  id: z.string(),
  at: z.string(),
  opponent: z.object({ handle: z.string(), name: z.string(), rating: z.number() }),
  before: z.number(),
  after: z.number(),
  delta: z.number(),
  expected: z.number(),
  k: z.number(),
  draw: z.number(),
  won: z.boolean(),
  score: z.string(),
  balanceBonus: z.number(),
});

export const ProfileSchema = z.object({
  nick: z.string().trim().regex(NICK_PATTERN),
  mainGame: GameId.nullable(),
  games: z.array(GameId).max(12),
  roles: z.array(RoleId).max(3),
  playstyle: PlaystyleId,
  schedules: z.array(ScheduleId).max(5),
  rank: RankId,
  languages: z.array(LanguageId).max(6),
  voiceChat: z.boolean(),
  bio: z.string().max(160),
  createdAt: z.string(),
  dna: z
    .object({
      scores: z.record(z.string(), z.number()),
      ranked: z.array(z.string()),
      archetypeId: z.string(),
      answers: z.record(z.string(), z.string()),
      computedAt: z.string(),
    })
    .nullable(),
  library: z
    .array(z.object({ slug: Slug, name: z.string().max(120), image: z.string().nullable(), addedAt: z.string() }))
    .max(200),
  savedPartners: z.array(z.string().regex(/^[a-z0-9-]+$/)).max(40),
  arena: z.object({
    rating: z.number(),
    peak: z.number(),
    matches: z.number().int(),
    wins: z.number().int(),
    losses: z.number().int(),
    history: z.array(ArenaMatchSchema).max(30),
  }),
  clan: z
    .object({ tag: Tag, joinedAt: z.string(), via: z.enum(["open", "application"]) })
    .nullable(),
  applications: z
    .array(z.object({ tag: Tag, at: z.string(), decision: z.enum(["accepted", "declined"]), summary: z.string() }))
    .max(20),
  xp: z.number().int().min(0),
  rewards: z.array(z.string()).max(400),
  stats: z.object({ squadSearches: z.number().int(), bestMatch: z.number() }),
});
