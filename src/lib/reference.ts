/**
 * reference.ts — dados de REFERÊNCIA (taxonomias), não dados dinâmicos.
 *
 * Catálogo (ranks, horários, funções...), jogos do domínio, DNA e
 * conquistas são pequenos e estáveis: entram no bundle e servem para
 * rótulos e cálculos locais (DNA, duelo da Arena). Jogadores, clãs,
 * ranking e catálogo da RAWG NÃO estão aqui: chegam pela API (useApi).
 * Tudo é validado com zod na primeira leitura.
 */

import achievementsJson from "@/data/achievements.json";
import catalogJson from "@/data/catalog.json";
import dnaJson from "@/data/dna.json";
import gamesJson from "@/data/games.json";
import squadGamesJson from "@/data/squad-games.json";
import roadmapJson from "@/data/roadmap.json";
import { createDnaEngine } from "@/lib/domain/dna";
import {
  AchievementSchema,
  CatalogSchema,
  DnaSchema,
  GameSchema,
  RoadmapSchema,
  SquadGameSchema,
} from "@/lib/validation/schemas";
import type { DomainData, GameSummary, Option } from "@/types/domain";
import { z } from "zod";

export const catalog = CatalogSchema.parse(catalogJson);
export const games = z.array(GameSchema).parse(gamesJson);
export const squadGames = z.array(SquadGameSchema).parse(squadGamesJson);
export const dna = DnaSchema.parse(dnaJson);
export const achievements = z.array(AchievementSchema).parse(achievementsJson);
export const roadmap = RoadmapSchema.parse(roadmapJson);

export const DOMAIN: DomainData = { catalog, games };
export const dnaEngine = createDnaEngine(dna);

const labelIn = (list: Option[]) => (id: string | null | undefined) => list.find((item) => item.id === id)?.label ?? id ?? "";

export const rankLabel = labelIn(catalog.rankLadder);
export const scheduleLabel = labelIn(catalog.schedules);
export const playstyleLabel = labelIn(catalog.playstyles);
export const roleLabel = labelIn(catalog.roles);
export const languageLabel = labelIn(catalog.languages);
export const regionLabel = labelIn(catalog.regions);
export const genreLabel = labelIn(catalog.genres);
export const platformLabel = labelIn(catalog.platforms);

export const gameById = (id: string | null | undefined) => games.find((game) => game.id === id) ?? null;
export const gameTitle = (id: string | null | undefined) => gameById(id)?.title ?? id ?? "";

/**
 * Filtros do catálogo. `slug` é o gênero na RAWG; `local` são os gêneros
 * equivalentes no catálogo local, usados quando a RAWG não está disponível.
 */
export const GENRE_FILTERS = [
  { slug: "action", label: "Ação", local: ["Action"] },
  { slug: "shooter", label: "Tiro", local: ["FPS", "Battle Royale"] },
  { slug: "role-playing-games-rpg", label: "RPG", local: ["RPG"] },
  { slug: "strategy", label: "Estratégia", local: ["Strategy", "MOBA"] },
  { slug: "adventure", label: "Aventura", local: ["Adventure"] },
  { slug: "sports", label: "Esportes", local: ["Sports"] },
  { slug: "racing", label: "Corrida", local: ["Racing"] },
  { slug: "simulation", label: "Simulação", local: ["Simulation", "Sandbox"] },
  { slug: "fighting", label: "Luta", local: ["Fighting"] },
  { slug: "indie", label: "Indie", local: ["Indie"] },
  { slug: "massively-multiplayer", label: "MMO", local: ["MMO"] },
] as const;

/** Plataformas: id local → "parent_platforms" da RAWG. */
export const PLATFORM_FILTERS = [
  { id: "pc", label: "PC", rawg: "1" },
  { id: "playstation", label: "PlayStation", rawg: "2" },
  { id: "xbox", label: "Xbox", rawg: "3" },
  { id: "switch", label: "Nintendo", rawg: "7" },
  { id: "mobile", label: "Celular", rawg: "4,8" },
] as const;

export const SORT_OPTIONS = [
  { id: "popular", label: "Mais populares" },
  { id: "rating", label: "Mais bem avaliados" },
  { id: "released", label: "Mais recentes" },
] as const;

/** Jogos que têm squads na RIVALY (com o slug da RAWG, para ligar o catálogo). */
export const squadGameList = squadGames.map((entry) => gameById(entry.gameId)).filter((game) => game !== null);

/** Um jogo do domínio no formato de card (capa local ou arte da marca). */
export function toGameSummary(game: (typeof games)[number]): GameSummary {
  return {
    slug: game.rawgSlug,
    name: game.title,
    released: String(game.year),
    rating: null,
    metacritic: null,
    genres: game.genre.map((id) => genreLabel(id)),
    platforms: game.platform.map((id) => platformLabel(id)),
    image: game.cover,
    art: { hue: game.hue, glyph: game.glyph },
    squadGameId: squadGames.some((entry) => entry.gameId === game.id) ? game.id : null,
  };
}

/** Liga um slug da RAWG (ou um nome) ao jogo de squad correspondente. */
export function squadGameFor(slug: string, name?: string): string | null {
  const bySlug = squadGames.find((entry) => entry.rawgSlug === slug);
  if (bySlug) return bySlug.gameId;
  if (!name) return null;
  const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const wanted = normalize(name);
  const byName = squadGames.find((entry) => normalize(gameTitle(entry.gameId)) === wanted);
  return byName?.gameId ?? null;
}
