/**
 * rng.ts — o acaso da comunidade simulada, sem acaso de verdade.
 *
 * Nenhum módulo de domínio usa Math.random(). Cada sorteio nasce de uma
 * semente montada com as partes da situação, por exemplo:
 *
 *     apelido do usuário + id do adversário + nº da partida + semana ISO
 *
 * Mesmo cenário, mesmo resultado (dá para auditar); a semana entra na
 * semente, então a comunidade muda de uma semana para a outra.
 * Portado sem mudanças de js/core/rng.js (V3).
 */

/** Hash de 32 bits (FNV-1a) das partes, unidas por "|". */
export function seedFrom(...parts: (string | number | null | undefined)[]): number {
  const text = parts.map((part) => String(part ?? "")).join("|");
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** mulberry32: 32 bits de estado, período 2^32 (simulação, não criptografia). */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rng = {
  next: () => number;
  /** Inteiro em [min, max]. */
  int: (min: number, max: number) => number;
  /** true com probabilidade p. */
  chance: (p: number) => boolean;
  pick: <T>(list: readonly T[]) => T;
  shuffle: <T>(list: readonly T[]) => T[];
};

/** Um gerador já semeado, com atalhos. */
export function rngFor(...parts: (string | number | null | undefined)[]): Rng {
  const next = mulberry32(seedFrom(...parts));
  return {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    chance: (p) => next() < p,
    pick: (list) => list[Math.floor(next() * list.length)],
    shuffle: (list) => {
      const copy = [...list];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}

/** djb2 de 32 bits, positivo. Usado para derivar visuais estáveis (emblema, avatar). */
export function hashString(input: string): number {
  let hash = 5381;
  const text = String(input ?? "");
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/* ============================================================
   SEMANA ISO 8601: começa na segunda; a semana 1 contém a primeira
   quinta-feira do ano. É a temporada da Arena.
   ============================================================ */

export function isoWeek(date: Date = new Date()): { year: number; week: number; key: string } {
  const day = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const weekday = day.getUTCDay() || 7;
  day.setUTCDate(day.getUTCDate() + 4 - weekday);
  const yearStart = new Date(Date.UTC(day.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((day.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  const year = day.getUTCFullYear();
  return { year, week, key: `${year}-W${String(week).padStart(2, "0")}` };
}

export const currentWeekKey = (date: Date = new Date()) => isoWeek(date).key;
