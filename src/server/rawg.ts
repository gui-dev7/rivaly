import "server-only";

import { z } from "zod";
import { GENRE_FILTERS, PLATFORM_FILTERS, squadGameFor } from "@/lib/reference";
import type { GameDetail, GameSummary } from "@/types/domain";
import { fallbackGames } from "./data-source";

/**
 * rawg.ts — o ÚNICO lugar que conhece a RAWG (https://rawg.io/apidocs).
 *
 * Segurança:
 *   - a chave vem de RAWG_API_KEY, só no servidor ("server-only" impede que
 *     este arquivo entre num bundle do navegador);
 *   - nunca logamos a chave nem a URL completa;
 *   - a resposta da RAWG é validada com zod e convertida em DTOs próprios.
 *     O navegador nunca recebe o JSON cru da RAWG.
 *
 * Resiliência: sem chave, com timeout (8 s), erro HTTP, limite estourado ou
 * resposta fora do formato, usamos o catálogo local (games-fallback.json) e
 * dizemos isso em meta.source = "local".
 *
 * Plano gratuito da RAWG: uso não comercial, cota mensal e atribuição
 * obrigatória ("Dados de jogos: RAWG", com link, no rodapé e no detalhe).
 */

const BASE = "https://api.rawg.io/api";
const TIMEOUT_MS = 8000;

export type CatalogSource = "rawg" | "local";
export type FallbackReason = "no_key" | "upstream_error" | "not_found_upstream";

const apiKey = () => process.env.RAWG_API_KEY?.trim() || null;
export const hasRawgKey = () => apiKey() !== null;

class RawgError extends Error {
  constructor(public readonly status: number) {
    super(`RAWG respondeu ${status}`);
  }
}

/* ---------- Formato (parcial) das respostas da RAWG ---------- */

const Named = z.object({ name: z.string(), slug: z.string().optional() });
const RawgGame = z.object({
  slug: z.string(),
  name: z.string(),
  released: z.string().nullable().optional(),
  background_image: z.string().nullable().optional(),
  rating: z.number().nullable().optional(),
  metacritic: z.number().nullable().optional(),
  genres: z.array(Named).nullable().optional(),
  parent_platforms: z.array(z.object({ platform: Named })).nullable().optional(),
});
const RawgList = z.object({ count: z.number(), results: z.array(RawgGame) });
const RawgDetail = RawgGame.extend({
  description_raw: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  developers: z.array(Named).nullable().optional(),
  playtime: z.number().nullable().optional(),
  website: z.string().nullable().optional(),
});

async function rawgFetch(path: string, params: Record<string, string>): Promise<unknown> {
  const key = apiKey();
  if (!key) throw new RawgError(0);
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set("key", key);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);

  const response = await fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { Accept: "application/json" },
    // Cache de dados do Next: a mesma busca não gasta cota por 1 hora.
    next: { revalidate: 3600 },
  });
  if (!response.ok) throw new RawgError(response.status);
  return response.json();
}

/* ---------- Mapeamento para os DTOs da RIVALY ---------- */

const GENRE_PT: Record<string, string> = {
  Action: "Ação", Shooter: "Tiro", "RPG": "RPG", Strategy: "Estratégia", Adventure: "Aventura", Sports: "Esportes",
  Racing: "Corrida", Simulation: "Simulação", Fighting: "Luta", Indie: "Indie", Puzzle: "Quebra-cabeça",
  "Massively Multiplayer": "MMO", Platformer: "Plataforma", Arcade: "Arcade", Casual: "Casual", Family: "Família",
  "Board Games": "Tabuleiro", Educational: "Educativo", Card: "Cartas",
};
const PLATFORM_PT: Record<string, string> = {
  PC: "PC", PlayStation: "PlayStation", Xbox: "Xbox", Nintendo: "Nintendo", iOS: "Celular", Android: "Celular",
  "Apple Macintosh": "Mac", Linux: "Linux", Web: "Navegador",
};

/** Versão recortada da imagem (bem menor que o original). */
export function rawgImage(url: string | null | undefined, size: "card" | "hero" = "card"): string | null {
  if (!url || !url.startsWith("https://media.rawg.io/media/")) return null;
  const transform = size === "card" ? "crop/600/400" : "resize/1280/-";
  return url.replace("https://media.rawg.io/media/", `https://media.rawg.io/media/${transform}/`);
}

/** Remove HTML e normaliza espaços (a descrição da RAWG pode vir em HTML). */
export function plainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function toSummary(game: z.infer<typeof RawgGame>): GameSummary {
  const platforms = [...new Set((game.parent_platforms ?? []).map((entry) => PLATFORM_PT[entry.platform.name] ?? entry.platform.name))];
  return {
    slug: game.slug,
    name: game.name,
    released: game.released ?? null,
    rating: game.rating ? Math.round(game.rating * 10) / 10 : null,
    metacritic: game.metacritic ?? null,
    genres: (game.genres ?? []).map((genre) => GENRE_PT[genre.name] ?? genre.name).slice(0, 3),
    platforms,
    image: rawgImage(game.background_image),
    squadGameId: squadGameFor(game.slug, game.name),
  };
}

function fallbackSummary(game: (typeof fallbackGames)[number]): GameSummary {
  return {
    slug: game.slug,
    name: game.name,
    released: game.released,
    rating: game.rating,
    metacritic: game.metacritic,
    genres: game.genres,
    platforms: game.platforms,
    image: game.image,
    art: { hue: game.hue, glyph: game.glyph },
    squadGameId: squadGameFor(game.slug, game.name),
  };
}

/* ---------- Catálogo local (reserva) ---------- */

const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export type GameQuery = { search?: string; page: number; pageSize: number; genre?: string; platform?: string; sort: "popular" | "rating" | "released" };

export function searchLocal(query: GameQuery) {
  const genre = GENRE_FILTERS.find((filter) => filter.slug === query.genre);
  const platformLabel = PLATFORM_FILTERS.find((filter) => filter.id === query.platform)?.label;
  const wanted = query.search ? normalize(query.search) : "";

  let list = fallbackGames.filter((game) => {
    if (wanted && !normalize(game.name).includes(wanted)) return false;
    if (genre && !genre.local.some((label) => game.genres.includes(labelForLocal(label)))) return false;
    if (platformLabel && !game.platforms.some((platform) => platform === platformLabel || (platformLabel === "Nintendo" && platform === "Nintendo Switch"))) return false;
    return true;
  });

  list = [...list].sort((a, b) => {
    if (query.sort === "released") return Number(b.released) - Number(a.released) || a.name.localeCompare(b.name);
    // "popular" e "rating": jogos com squad primeiro (no local não há nota).
    const squadA = squadGameFor(a.slug, a.name) ? 1 : 0;
    const squadB = squadGameFor(b.slug, b.name) ? 1 : 0;
    return squadB - squadA || a.name.localeCompare(b.name, "pt-BR");
  });

  const start = (query.page - 1) * query.pageSize;
  return { items: list.slice(start, start + query.pageSize).map(fallbackSummary), total: list.length };
}

/** Os gêneros do catálogo local estão gravados com rótulo em PT-BR. */
function labelForLocal(id: string) {
  const map: Record<string, string> = {
    Action: "Ação", FPS: "FPS", "Battle Royale": "Battle Royale", RPG: "RPG", Strategy: "Estratégia", MOBA: "MOBA",
    Adventure: "Aventura", Sports: "Esportes", Racing: "Corrida", Simulation: "Simulação", Sandbox: "Sandbox",
    Fighting: "Luta", Indie: "Indie", MMO: "MMO",
  };
  return map[id] ?? id;
}

/* ---------- API pública deste módulo ---------- */

export async function searchGames(query: GameQuery): Promise<{ items: GameSummary[]; total: number; source: CatalogSource; reason?: FallbackReason }> {
  if (!hasRawgKey()) return { ...searchLocal(query), source: "local", reason: "no_key" };

  const params: Record<string, string> = {
    page: String(query.page),
    page_size: String(query.pageSize),
    ordering: { popular: "-added", rating: "-rating", released: "-released" }[query.sort],
  };
  if (query.search) {
    params.search = query.search;
    params.search_precise = "true";
  }
  if (query.genre && GENRE_FILTERS.some((filter) => filter.slug === query.genre)) params.genres = query.genre;
  const platform = PLATFORM_FILTERS.find((filter) => filter.id === query.platform);
  if (platform) params.parent_platforms = platform.rawg;
  if (query.sort === "released" && !query.search) params.dates = `2000-01-01,${new Date().toISOString().slice(0, 10)}`;

  try {
    const data = RawgList.parse(await rawgFetch("/games", params));
    return { items: data.results.map(toSummary), total: Math.min(data.count, 50 * query.pageSize), source: "rawg" };
  } catch (error) {
    console.warn("[rawg] busca indisponível, usando o catálogo local:", error instanceof RawgError ? `HTTP ${error.status}` : (error as Error).name);
    return { ...searchLocal(query), source: "local", reason: "upstream_error" };
  }
}

export async function getGame(slug: string): Promise<{ game: GameDetail | null; source: CatalogSource }> {
  const local = fallbackGames.find((game) => game.slug === slug);
  const fromLocal = (): GameDetail | null =>
    local ? { ...fallbackSummary(local), description: local.description, developers: [], playtime: null, website: null } : null;

  if (!hasRawgKey()) return { game: fromLocal(), source: "local" };

  try {
    const raw = RawgDetail.parse(await rawgFetch(`/games/${encodeURIComponent(slug)}`, {}));
    const description = plainText(raw.description_raw || raw.description || "").slice(0, 1600);
    return {
      game: {
        ...toSummary(raw),
        image: rawgImage(raw.background_image, "hero"),
        description: description || "A RAWG não tem descrição para este jogo.",
        developers: (raw.developers ?? []).map((developer) => developer.name).slice(0, 4),
        playtime: raw.playtime || null,
        website: raw.website && /^https?:\/\//.test(raw.website) ? raw.website : null,
      },
      source: "rawg",
    };
  } catch (error) {
    if (error instanceof RawgError && error.status === 404) {
      const game = fromLocal();
      return { game, source: "local" };
    }
    console.warn("[rawg] detalhe indisponível, usando o catálogo local:", error instanceof RawgError ? `HTTP ${error.status}` : (error as Error).name);
    return { game: fromLocal(), source: "local" };
  }
}
