/**
 * Route Handlers chamados direto (sem servidor): contrato { data, meta } /
 * { error }, validação com zod (400 em PT-BR), 404, 415, injeção de falhas,
 * limite de requisições e a regra de ouro: a chave da RAWG nunca sai.
 */
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { GET as gamesGET } from "@/app/api/games/route";
import { GET as gameGET } from "@/app/api/games/[slug]/route";
import { GET as playersGET } from "@/app/api/players/route";
import { GET as playerGET } from "@/app/api/players/[nick]/route";
import { GET as clansGET } from "@/app/api/clans/route";
import { GET as clanGET } from "@/app/api/clans/[tag]/route";
import { GET as rankingGET } from "@/app/api/ranking/route";
import { POST as matchPOST } from "@/app/api/squads/match/route";

const req = (path: string, _init?: undefined, ip = `10.0.0.${Math.floor(Math.random() * 200)}`) =>
  new NextRequest(`http://localhost${path}`, { headers: { "x-forwarded-for": ip } });
const ctx = <K extends string>(key: K, value: string) => ({ params: Promise.resolve({ [key]: value } as Record<K, string>) });

beforeEach(() => {
  vi.stubEnv("RAWG_API_KEY", "");
  vi.stubEnv("ENABLE_FAULT_INJECTION", "");
});
afterEach(() => vi.unstubAllEnvs());

describe("catálogo de jogos", () => {
  test("sem chave da RAWG, usa o catálogo local e diz isso em meta.source", async () => {
    const response = await gamesGET(req("/api/games?pageSize=5"));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.meta).toMatchObject({ source: "local", page: 1, pageSize: 5 });
    expect(body.data).toHaveLength(5);
    expect(body.data[0]).toHaveProperty("slug");
  });

  test("busca, filtros e paginação no catálogo local", async () => {
    const body = await (await gamesGET(req("/api/games?search=elden"))).json();
    expect(body.data.map((game: { name: string }) => game.name)).toEqual(["Elden Ring"]);
    const shooters = await (await gamesGET(req("/api/games?genre=shooter&platform=pc&pageSize=20"))).json();
    expect(shooters.data.length).toBeGreaterThan(2);
    expect(shooters.data.every((game: { platforms: string[] }) => game.platforms.includes("PC"))).toBe(true);
  });

  test("entrada inválida → 400 com mensagem em português", async () => {
    for (const query of ["page=0", "pageSize=99", `search=${"x".repeat(61)}`, "platform=nintendo64", "search=<script>"]) {
      const response = await gamesGET(req(`/api/games?${query}`));
      const body = await response.json();
      expect(response.status, query).toBe(400);
      expect(body.error.code).toBe("invalid_input");
      expect(body.error.message).toMatch(/Parâmetro/);
    }
  });

  test("detalhe: existe → 200; não existe → 404; slug malformado → 400", async () => {
    expect((await gameGET(req("/api/games/valorant"), ctx("slug", "valorant"))).status).toBe(200);
    expect((await gameGET(req("/api/games/x"), ctx("slug", "nao-existe-xyz"))).status).toBe(404);
    expect((await gameGET(req("/api/games/x"), ctx("slug", "BAD SLUG!"))).status).toBe(400);
  });

  test("com a chave e a RAWG fora do ar, cai no local e nunca vaza a chave", async () => {
    vi.stubEnv("RAWG_API_KEY", "chave-secreta-de-teste");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const response = await gamesGET(req("/api/games?search=dota"));
    const text = await response.text();
    expect(JSON.parse(text).meta.source).toBe("local");
    expect(text).not.toContain("chave-secreta-de-teste");
    expect(JSON.stringify(warn.mock.calls)).not.toContain("chave-secreta-de-teste");
    expect(fetchSpy).toHaveBeenCalledOnce();
  });

  test("com a chave e a RAWG no ar, devolve DTOs próprios (nada da resposta crua)", async () => {
    vi.stubEnv("RAWG_API_KEY", "chave-secreta-de-teste");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({
        count: 1,
        results: [
          {
            id: 3328,
            slug: "the-witcher-3-wild-hunt",
            name: "The Witcher 3: Wild Hunt",
            released: "2015-05-18",
            background_image: "https://media.rawg.io/media/games/618/618c2031a07bbff6b4f611f10b6bcdbc.jpg",
            rating: 4.66,
            metacritic: 92,
            genres: [{ name: "Action", slug: "action" }, { name: "RPG", slug: "role-playing-games-rpg" }],
            parent_platforms: [{ platform: { name: "PC", slug: "pc" } }, { platform: { name: "PlayStation", slug: "playstation" } }],
            esrb_rating: { name: "Mature" },
            tags: [{ name: "Open World" }],
          },
        ],
      }),
    );
    const body = await (await gamesGET(req("/api/games?search=witcher"))).json();
    expect(body.meta.source).toBe("rawg");
    expect(body.data[0]).toEqual({
      slug: "the-witcher-3-wild-hunt",
      name: "The Witcher 3: Wild Hunt",
      released: "2015-05-18",
      rating: 4.7,
      metacritic: 92,
      genres: ["Ação", "RPG"],
      platforms: ["PC", "PlayStation"],
      image: "https://media.rawg.io/media/crop/600/400/games/618/618c2031a07bbff6b4f611f10b6bcdbc.jpg",
      squadGameId: null,
    });
  });

  test("limite de requisições por IP → 429 com Retry-After", async () => {
    let last: Response | null = null;
    for (let i = 0; i < 41; i += 1) last = await gamesGET(req("/api/games?pageSize=1", undefined, "203.0.113.9"));
    expect(last?.status).toBe(429);
    expect(Number(last?.headers.get("retry-after"))).toBeGreaterThan(0);
  });
});

describe("comunidade simulada", () => {
  test("jogadores: lista, filtro por jogo e compatibilidade quando o perfil vem na query", async () => {
    const all = await (await playersGET(req("/api/players"))).json();
    expect(all.data).toHaveLength(33);
    expect(all.data[0]).not.toHaveProperty("compatibility");
    const withProfile = await (await playersGET(req("/api/players?game=valorant&rank=Diamond&playstyle=competitive&roles=support&langs=pt"))).json();
    expect(withProfile.data.every((player: { games: string[] }) => player.games.includes("valorant"))).toBe(true);
    expect(withProfile.data[0].compatibility).toBeGreaterThanOrEqual(withProfile.data.at(-1).compatibility);
  });

  test("jogador: 200, 404 e 400", async () => {
    const ok = await playerGET(req("/api/players/nova"), ctx("nick", "nova"));
    expect((await ok.json()).data.ratingBreakdown).toHaveLength(4);
    expect((await playerGET(req("/api/players/x"), ctx("nick", "fulano"))).status).toBe(404);
    expect((await playerGET(req("/api/players/x"), ctx("nick", "a"))).status).toBe(400);
  });

  test("clãs e detalhe com compatibilidade fator a fator", async () => {
    const list = await (await clansGET(req("/api/clans?policy=open"))).json();
    expect(list.data.every((clan: { policy: string }) => clan.policy === "open")).toBe(true);
    const detail = await (await clanGET(req("/api/clans/nox?game=valorant&rank=Diamond"), ctx("tag", "nox"))).json();
    expect(detail.data.roster.length).toBe(detail.data.members);
    expect(detail.data.compatibilityFactors).toHaveLength(7);
    expect((await clanGET(req("/api/clans/x"), ctx("tag", "ZZZZ"))).status).toBe(404);
    expect((await clanGET(req("/api/clans/x"), ctx("tag", "muitolonga"))).status).toBe(400);
  });

  test("ranking: ordenado por pontos e depois rating, com posições", async () => {
    const body = await (await rankingGET(req("/api/ranking?limit=10"))).json();
    const rows = body.data as { position: number; points: number; rating: number }[];
    rows.forEach((row, index) => {
      expect(row.position).toBe(index + 1);
      if (index > 0) expect(rows[index - 1].points > row.points || (rows[index - 1].points === row.points && rows[index - 1].rating >= row.rating)).toBe(true);
    });
    expect(body.meta.week).toMatch(/^\d{4}-W\d{2}$/);
    expect((await rankingGET(req("/api/ranking?tab=xyz"))).status).toBe(400);
  });

  test("squad finder: JSON obrigatório, validação e breakdown de 7 fatores", async () => {
    const post = (body: string, type = "application/json") => matchPOST(new Request("http://localhost/api/squads/match", { method: "POST", body, headers: { "content-type": type } }));
    const ok = await (await post(JSON.stringify({ game: "valorant", rank: "Diamond", limit: 3 }))).json();
    expect(ok.data).toHaveLength(3);
    expect(ok.data[0].result.breakdown).toHaveLength(7);
    expect((await post("x=1", "application/x-www-form-urlencoded")).status).toBe(415);
    expect((await post("{quebrado")).status).toBe(400);
    expect((await post(JSON.stringify({ game: "<script>" }))).status).toBe(400);
    expect((await post(JSON.stringify({ limit: 500 }))).status).toBe(400);
  });
});

describe("injeção de falhas (só com ENABLE_FAULT_INJECTION=true)", () => {
  test("desligada: ?simulate=error é ignorado", async () => {
    expect((await rankingGET(req("/api/ranking?simulate=error"))).status).toBe(200);
  });
  test("ligada: ?simulate=error → 502 com o envelope de erro", async () => {
    vi.stubEnv("ENABLE_FAULT_INJECTION", "true");
    const response = await rankingGET(req("/api/ranking?simulate=error"));
    expect(response.status).toBe(502);
    expect((await response.json()).error.code).toBe("simulated_failure");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});
