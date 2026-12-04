/**
 * avatar.ts — avatar gerado localmente (substitui o DiceBear da V3).
 *
 * Iniciais do apelido sobre uma grade 4×4 espelhada, derivada do hash do
 * apelido. Nenhuma requisição externa: o CSP não precisa liberar outro host
 * e o avatar funciona offline. Mesmo apelido, mesmo desenho.
 */

import { hashString } from "./rng";

export function initialsOf(name: string): string {
  const words = String(name ?? "").trim().split(/[\s_-]+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/** 16 células (4 colunas × 4 linhas), espelhadas no eixo vertical. */
export function avatarCells(seed: string): boolean[] {
  const hash = hashString(`avatar:${seed.toLowerCase()}`);
  const cells: boolean[] = [];
  for (let row = 0; row < 4; row += 1) {
    const left = [(hash >> (row * 4)) & 1, (hash >> (row * 4 + 1)) & 1];
    cells.push(Boolean(left[0]), Boolean(left[1]), Boolean(left[1]), Boolean(left[0]));
  }
  return cells;
}
