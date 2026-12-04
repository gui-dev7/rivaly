/**
 * emblem.ts — emblema de clã: formato do escudo, padrão e paleta.
 *
 * Só dados e regras; o SVG é desenhado pelo componente <Emblem />. As
 * cores são só as da marca (preto, amarelo e neutros). Quem não escolhe
 * recebe um emblema derivado da tag (hash), sempre igual para a mesma tag.
 * Portado de clans-store.js (V3).
 */

import type { Emblem } from "@/types/domain";
import { hashString } from "./rng";

export const EMBLEM_SHAPES = {
  classic: { label: "Clássico", path: "M32 4 58 13v18c0 15-11 25-26 29C17 56 6 46 6 31V13z" },
  heater: { label: "Reto", path: "M6 4h52v30L32 60 6 34z" },
  kite: { label: "Pipa", path: "M32 2 58 18 32 62 6 18z" },
  crest: { label: "Torre", path: "M6 6h9v7h7V6h7v7h6V6h7v7h7V6h9v28L32 60 6 34z" },
  banner: { label: "Estandarte", path: "M8 4h48v56L32 46 8 60z" },
  pennant: { label: "Flâmula", path: "M6 6h52v34L32 60 6 40z" },
  hex: { label: "Hexágono", path: "M32 4 57 18v28L32 60 7 46V18z" },
  octagon: { label: "Medalhão", path: "M20 4h24l16 16v24L44 60H20L4 44V20z" },
  diamond: { label: "Losango", path: "M32 3 61 32 32 61 3 32z" },
  square: { label: "Quadrado", path: "M6 6h52v52H6z" },
} as const;

/** Cada padrão é uma lista de formas; "soft" usa o tom secundário da paleta. */
export const EMBLEM_PATTERNS = {
  plain: { label: "Liso", parts: [] },
  base: { label: "Faixa inferior", parts: [{ kind: "rect", x: 0, y: 40, w: 64, h: 24, soft: false }] },
  diagonal: { label: "Diagonal", parts: [{ kind: "path", d: "M0 64 64 0v16L16 64z", soft: false }] },
  half: { label: "Metade", parts: [{ kind: "rect", x: 0, y: 0, w: 32, h: 64, soft: true }] },
  bars: {
    label: "Duas faixas",
    parts: [
      { kind: "rect", x: 0, y: 0, w: 64, h: 10, soft: false },
      { kind: "rect", x: 0, y: 54, w: 64, h: 10, soft: false },
    ],
  },
  cross: {
    label: "Cruz",
    parts: [
      { kind: "rect", x: 27, y: 0, w: 10, h: 64, soft: false },
      { kind: "rect", x: 0, y: 27, w: 64, h: 10, soft: false },
    ],
  },
  chevron: { label: "Chevron", parts: [{ kind: "path", d: "M0 30 32 54 64 30v14L32 68 0 44z", soft: false }] },
  quarters: {
    label: "Quartos",
    parts: [
      { kind: "rect", x: 0, y: 0, w: 32, h: 32, soft: true },
      { kind: "rect", x: 32, y: 32, w: 32, h: 32, soft: true },
    ],
  },
} as const;

/** Cores por paleta, em tokens da marca (classes do Tailwind). */
export const EMBLEM_PALETTES = {
  classic: { label: "Amarelo no preto", base: "fill-ink", accent: "fill-primary", soft: "fill-surface-3", edge: "stroke-primary", text: "fill-bone" },
  inverse: { label: "Preto no amarelo", base: "fill-primary", accent: "fill-ink", soft: "fill-ink/35", edge: "stroke-ink", text: "fill-ink" },
  bone: { label: "Osso no preto", base: "fill-ink", accent: "fill-bone", soft: "fill-surface-3", edge: "stroke-bone", text: "fill-bone" },
  steel: { label: "Grafite e amarelo", base: "fill-surface-3", accent: "fill-ink", soft: "fill-ink/55", edge: "stroke-primary", text: "fill-bone" },
} as const;

export type EmblemShape = keyof typeof EMBLEM_SHAPES;
export type EmblemPattern = keyof typeof EMBLEM_PATTERNS;
export type EmblemPalette = keyof typeof EMBLEM_PALETTES;

export const cleanTag = (tag: string) => String(tag ?? "").toUpperCase().slice(0, 4) || "??";

/** Emblema padrão de uma tag: o hash escolhe as peças, sempre igual. */
export function defaultEmblem(tag: string): { shape: EmblemShape; pattern: EmblemPattern; palette: EmblemPalette } {
  const hash = hashString(`emblem:${cleanTag(tag)}`);
  const shapes = Object.keys(EMBLEM_SHAPES) as EmblemShape[];
  const patterns = (Object.keys(EMBLEM_PATTERNS) as EmblemPattern[]).filter((id) => id !== "plain");
  return { shape: shapes[hash % shapes.length], pattern: patterns[(hash >> 3) % patterns.length], palette: "classic" };
}

/** Completa uma escolha parcial ou inválida com o padrão da tag. */
export function resolveEmblem(tag: string, emblem: Partial<Emblem> | null = null) {
  const base = defaultEmblem(tag);
  const isShape = (id: unknown): id is EmblemShape => typeof id === "string" && id in EMBLEM_SHAPES;
  const isPattern = (id: unknown): id is EmblemPattern => typeof id === "string" && id in EMBLEM_PATTERNS;
  const isPalette = (id: unknown): id is EmblemPalette => typeof id === "string" && id in EMBLEM_PALETTES;
  return {
    shape: isShape(emblem?.shape) ? emblem.shape : base.shape,
    pattern: isPattern(emblem?.pattern) ? emblem.pattern : base.pattern,
    palette: isPalette(emblem?.palette) ? emblem.palette : base.palette,
  };
}

/** Tamanho da fonte da tag dentro do escudo (tags maiores, letra menor). */
export const emblemFontSize = (tag: string) => {
  const length = cleanTag(tag).length;
  return length >= 4 ? 17 : length === 3 ? 21 : 25;
};
