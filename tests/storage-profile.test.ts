/**
 * storage.ts (LocalStorage validado com zod) e as operações puras do perfil.
 */
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { createRateLimiter } from "@/server/rate-limit";
import { plainText, rawgImage } from "@/server/rawg";
import {
  addToLibrary,
  createProfile,
  demoProfile,
  playDuel,
  profileQuery,
  recordApplication,
  recordSearch,
  settleRewards,
  toggleSavedPartner,
} from "@/lib/profile";
import { PROFILE_KEY, SCHEMA_VERSION, clearRivalyData, readProfile, writeProfile } from "@/lib/storage";
import { profileCompletion, progressSnapshot } from "@/lib/domain/achievements";
import { achievements } from "@/lib/reference";

/* LocalStorage em memória (o teste roda em Node). */
function fakeWindow() {
  const store = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, String(value)),
    removeItem: (key: string) => void store.delete(key),
    key: (index: number) => [...store.keys()][index] ?? null,
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
  };
  return Object.assign(new EventTarget(), { localStorage });
}

beforeEach(() => {
  (globalThis as { window?: unknown }).window = fakeWindow();
});
afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

const base = () =>
  createProfile({
    nick: "Teste_1",
    mainGame: "valorant",
    games: ["valorant"],
    roles: ["support"],
    playstyle: "competitive",
    schedules: ["night"],
    rank: "Gold",
    languages: ["pt"],
    voiceChat: true,
    bio: "",
  });

describe("storage", () => {
  test("vazio, grava, lê de volta e apaga só as chaves da RIVALY", () => {
    expect(readProfile().status).toBe("empty");
    expect(writeProfile(base())).toBe(true);
    const read = readProfile();
    expect(read.status).toBe("ok");
    expect(read.profile?.nick).toBe("Teste_1");
    window.localStorage.setItem("outro-site", "fica");
    clearRivalyData();
    expect(readProfile().status).toBe("empty");
    expect(window.localStorage.getItem("outro-site")).toBe("fica");
  });

  test("dado corrompido, editado à mão ou de outra versão não quebra a tela", () => {
    for (const raw of ["{nao é json", JSON.stringify({ version: SCHEMA_VERSION, profile: { nick: "<b>x</b>" } }), JSON.stringify({ version: 1, profile: base() })]) {
      window.localStorage.setItem(PROFILE_KEY, raw);
      expect(readProfile()).toEqual({ profile: null, status: "corrupted" });
    }
  });

  test("não grava perfil inválido", () => {
    expect(writeProfile({ ...base(), nick: "<script>" })).toBe(false);
    expect(readProfile().status).toBe("empty");
  });
});

describe("perfil", () => {
  test("criar dá 100 XP uma vez; biblioteca e parceiro dão XP uma vez cada", () => {
    let profile = base();
    expect(profile.xp).toBe(100);
    profile = addToLibrary(profile, { slug: "valorant", name: "Valorant", image: null });
    profile = addToLibrary(profile, { slug: "valorant", name: "Valorant", image: null });
    expect(profile.library).toHaveLength(1);
    expect(profile.xp).toBe(150);
    profile = toggleSavedPartner(profile, "nova");
    profile = toggleSavedPartner(profile, "nova");
    profile = toggleSavedPartner(profile, "nova");
    expect(profile.savedPartners).toEqual(["nova"]);
    expect(profile.xp).toBe(210);
  });

  test("busca de squad conta o melhor match e o bônus de match perfeito uma vez", () => {
    let profile = recordSearch(base(), 93, "valorant");
    profile = recordSearch(profile, 95, "valorant");
    expect(profile.stats).toEqual({ squadSearches: 2, bestMatch: 95 });
    expect(profile.xp).toBe(100 + 150 + 120);
  });

  test("duelo: determinístico, atualiza rating e histórico", () => {
    const opponent = { handle: "lorena", name: "Lorena", rating: 1417 };
    const now = new Date(2026, 11, 4);
    const first = playDuel(base(), opponent, now);
    const again = playDuel(base(), opponent, now);
    expect(first.outcome).toEqual(again.outcome);
    expect(first.profile.arena.matches).toBe(1);
    expect(first.profile.arena.rating).toBe(first.outcome.after);
    expect(first.profile.arena.history[0].opponent.handle).toBe("lorena");
    expect(first.preview.k).toBe(40);
  });

  test("candidatura aceita entra no clã e rende XP uma vez", () => {
    const decision = { decision: "accepted" as const, summary: "ok" };
    let profile = recordApplication(base(), "BLOC", decision, "open");
    profile = recordApplication(profile, "BLOC", decision, "open");
    expect(profile.clan?.tag).toBe("BLOC");
    expect(profile.xp).toBe(100 + 150);
    const declined = recordApplication(base(), "NOX", { decision: "declined", summary: "não" }, "application");
    expect(declined.clan).toBeNull();
  });

  test("conquistas e reputação estabilizam; demo é um perfil válido", () => {
    const demo = demoProfile(new Date(2026, 11, 4));
    const settled = settleRewards(demo);
    const snapshot = progressSnapshot(settled.profile, achievements);
    expect(snapshot.unlocked.map((a) => a.id)).toEqual(expect.arrayContaining(["first-step", "game-on", "squad-up"]));
    expect(settleRewards(settled.profile).newlyUnlocked).toEqual([]);
    expect(writeProfile(settled.profile)).toBe(true);
    expect(profileCompletion(settled.profile)).toBe(80); // falta só o DNA
  });

  test("query de perfil só leva campos do motor (nada de bio, XP ou biblioteca)", () => {
    const query = new URLSearchParams(profileQuery(base()));
    expect([...query.keys()].sort()).toEqual(["game", "langs", "playstyle", "rank", "roles", "schedule", "voice"]);
  });
});

describe("servidor: utilitários", () => {
  test("limite de requisições com janela deslizante", () => {
    let now = 0;
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000, now: () => now });
    expect(limiter.check("a").ok).toBe(true);
    expect(limiter.check("a").ok).toBe(true);
    const blocked = limiter.check("a");
    expect(blocked).toEqual({ ok: false, remaining: 0, retryAfterSeconds: 1 });
    expect(limiter.check("b").ok).toBe(true);
    now = 1001;
    expect(limiter.check("a").ok).toBe(true);
  });

  test("imagens só da CDN da RAWG; descrição sem HTML", () => {
    expect(rawgImage("https://media.rawg.io/media/games/a/b.jpg")).toBe("https://media.rawg.io/media/crop/600/400/games/a/b.jpg");
    expect(rawgImage("https://evil.example/x.jpg")).toBeNull();
    expect(plainText("<p>Olá <b>mundo</b> &amp; cia</p><script>x</script>")).toBe("Olá mundo & cia\n\nx");
  });
});
