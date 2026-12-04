/**
 * dna.ts — DNA Gamer: 10 perguntas → 6 atributos → 1 arquétipo.
 *
 * Cada opção soma pesos em atributos. A nota de cada atributo é
 * normalizada pelo máximo possível no questionário e vai de 18 a 98
 * (ninguém é "0% social", só menos). O arquétipo sai dos dois atributos
 * mais fortes: combinações primeiro, depois o de eixo único.
 * Portado de gamer-dna.js (V3) sem mudar pesos nem desempates.
 */

import type { Dna } from "@/types/domain";

const SCORE_FLOOR = 18;
const SCORE_RANGE = 80;
const TIE_BREAK_ORDER = ["strategist", "competitive", "social", "explorer", "achiever", "collector"];

export function createDnaEngine(dna: Dna) {
  const attributeIds = dna.attributes.map((attribute) => attribute.id);

  // O melhor que cada atributo pode alcançar, calculado a partir das perguntas.
  const maxPossible: Record<string, number> = Object.fromEntries(attributeIds.map((id) => [id, 0]));
  dna.questions.forEach((question) => {
    attributeIds.forEach((id) => {
      maxPossible[id] += Math.max(...question.options.map((option) => option.weights[id] ?? 0));
    });
  });

  function scores(answers: Record<string, string>): Record<string, number> {
    const raw: Record<string, number> = Object.fromEntries(attributeIds.map((id) => [id, 0]));
    dna.questions.forEach((question) => {
      const option = question.options.find((candidate) => candidate.id === answers[question.id]);
      if (!option) return;
      Object.entries(option.weights).forEach(([attribute, weight]) => {
        if (attribute in raw) raw[attribute] += weight;
      });
    });
    return Object.fromEntries(
      attributeIds.map((id) => [id, Math.round(SCORE_FLOOR + SCORE_RANGE * Math.min(1, raw[id] / (maxPossible[id] || 1)))]),
    );
  }

  function rank(values: Record<string, number>): string[] {
    return [...attributeIds].sort((a, b) => {
      const diff = (values[b] ?? 0) - (values[a] ?? 0);
      return diff !== 0 ? diff : TIE_BREAK_ORDER.indexOf(a) - TIE_BREAK_ORDER.indexOf(b);
    });
  }

  function archetype(values: Record<string, number>) {
    const [first, second] = rank(values);
    const combination = dna.archetypes.find((item) => item.secondary && item.primary === first && item.secondary === second);
    if (combination) return combination;
    return dna.archetypes.find((item) => !item.secondary && item.primary === first) ?? dna.archetypes[dna.archetypes.length - 1];
  }

  /** O objeto guardado no perfil. */
  function build(answers: Record<string, string>, now: Date = new Date()) {
    const values = scores(answers);
    return {
      scores: values,
      ranked: rank(values),
      archetypeId: archetype(values).id,
      answers: { ...answers },
      computedAt: now.toISOString(),
    };
  }

  const isComplete = (answers: Record<string, string>) =>
    dna.questions.every((question) => question.options.some((option) => option.id === answers[question.id]));

  return { attributeIds, scores, rank, archetype, build, isComplete };
}
