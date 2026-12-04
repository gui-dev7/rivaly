/**
 * xp.ts — XP, nível e as ferramentas de 1º e 2º grau por trás deles.
 *
 *   Passo para sair do nível L (1º grau):  step(L)  = 500L + 500
 *   XP acumulado para chegar ao nível L:    total(L) = 250L² + 250L − 500
 *
 * total(L) é a soma dos passos dos níveis 1 … L−1 (somar uma função de
 * 1º grau dá uma de 2º grau). Para ir do XP ao nível, resolve-se
 *     250L² + 250L − (500 + xp) = 0
 * por Bhaskara: O(1), nenhum laço. Portado sem mudanças de formulas.js (V3).
 */

/** f(x) = a·x + b. `a` é a taxa de variação; `b`, o valor em x = 0. */
export const linear = (a: number, b: number) => (x: number) => a * x + b;

/** f(x) = a·x² + b·x + c. */
export const quadratic = (a: number, b: number, c: number) => (x: number) => a * x * x + b * x + c;

/** Raízes de a·x² + b·x + c = 0. Δ = b² − 4ac;  x = (−b ± √Δ) / 2a. */
export function bhaskara(a: number, b: number, c: number): { delta: number; roots: number[] } {
  if (a === 0) throw new RangeError("Não é uma equação do 2º grau (a = 0).");
  const delta = b * b - 4 * a * c;
  if (delta < 0) return { delta, roots: [] };
  const sqrt = Math.sqrt(delta);
  const x1 = (-b - sqrt) / (2 * a);
  const x2 = (-b + sqrt) / (2 * a);
  return { delta, roots: delta === 0 ? [x1] : [Math.min(x1, x2), Math.max(x1, x2)] };
}

/** Vértice: x = −b / 2a. Máximo se a < 0, mínimo se a > 0. */
export function vertex(a: number, b: number, c: number) {
  if (a === 0) throw new RangeError("Não é uma parábola (a = 0).");
  const x = -b / (2 * a);
  return { x, y: quadratic(a, b, c)(x), kind: a < 0 ? ("máximo" as const) : ("mínimo" as const) };
}

/** Soma ponderada Σ wᵢ·sᵢ (de 1º grau em cada nota sᵢ). */
export function weightedSum(weights: number[], scores: number[]): number {
  if (weights.length !== scores.length) throw new RangeError("Pesos e notas precisam ter o mesmo tamanho.");
  let total = 0;
  for (let i = 0; i < weights.length; i += 1) total += weights[i] * scores[i];
  return total;
}

export const XP_CURVE = { step: { a: 500, b: 500 }, total: { a: 250, b: 250, c: -500 } } as const;

const stepLine = linear(XP_CURVE.step.a, XP_CURVE.step.b);
const totalParabola = quadratic(XP_CURVE.total.a, XP_CURVE.total.b, XP_CURVE.total.c);

/** XP para sair do nível L: 500L + 500. */
export const xpStepForLevel = (level: number) => stepLine(Math.max(1, level));

/** XP acumulado para chegar ao nível L: 250L² + 250L − 500. */
export const totalXpForLevel = (level: number) => totalParabola(Math.max(1, Math.floor(level)));

/** Nível a partir do XP, pela raiz positiva de Bhaskara. */
export function levelFromXp(xp: number): number {
  const safeXp = Math.max(0, Number(xp) || 0);
  const { a, b, c } = XP_CURVE.total;
  const { roots } = bhaskara(a, b, c - safeXp);
  const positive = roots[roots.length - 1];
  // Arredondar a 1e-9 evita que 2.9999999 vire 2 por erro de ponto flutuante.
  return Math.max(1, Math.floor(Math.round(positive * 1e9) / 1e9));
}

/** Progresso dentro do nível atual, para a barra de XP. */
export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const floor = totalXpForLevel(level);
  const step = xpStepForLevel(level);
  const into = Math.max(0, xp - floor);
  return { level, xp, into, step, remaining: step - into, percent: Math.min(100, (into / step) * 100) };
}

/* ---------- Nível do clã: xp(N) = 120·(N − 1)²  ⇔  N = 1 + ⌊√(xp / 120)⌋ ---------- */

export const CLAN_XP_FACTOR = 120;
export const clanXpForLevel = (level: number) => CLAN_XP_FACTOR * (Math.max(1, level) - 1) ** 2;
export const clanLevelFromXp = (xp: number) => 1 + Math.floor(Math.sqrt(Math.max(0, xp) / CLAN_XP_FACTOR));
