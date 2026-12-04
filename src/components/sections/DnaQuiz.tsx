"use client";

import { useState, type FormEvent } from "react";
import { dna, dnaEngine } from "@/lib/reference";
import { cx } from "@/lib/cx";
import type { Profile } from "@/types/domain";
import { Button } from "@/components/ui/Button";

/** As 10 perguntas do DNA Gamer, uma por fieldset (rádios com legenda). */
export function DnaQuiz({ onDone, initial }: { onDone: (result: NonNullable<Profile["dna"]>) => void; initial?: Record<string, string> }) {
  const [answers, setAnswers] = useState<Record<string, string>>(initial ?? {});
  const [error, setError] = useState("");
  const answered = dna.questions.filter((question) => answers[question.id]).length;

  function submit(event: FormEvent) {
    event.preventDefault();
    const missing = dna.questions.find((question) => !answers[question.id]);
    if (missing) {
      setError(`Faltam ${dna.questions.length - answered} perguntas. A primeira sem resposta já está selecionada.`);
      document.querySelector<HTMLInputElement>(`input[name="${missing.id}"]`)?.focus();
      return;
    }
    setError("");
    onDone(dnaEngine.build(answers));
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <p className="text-sm text-muted" aria-live="polite">
        {answered} de {dna.questions.length} respondidas
      </p>
      <ol className="flex flex-col gap-6">
        {dna.questions.map((question, index) => (
          <li key={question.id}>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-lg font-bold">
                <span className="mr-2 display text-2xl text-primary">{String(index + 1).padStart(2, "0")}</span>
                {question.prompt}
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {question.options.map((option) => {
                  const checked = answers[question.id] === option.id;
                  return (
                    <label
                      key={option.id}
                      className={cx(
                        "flex min-h-11 cursor-pointer items-center gap-3 border-2 px-3 py-2 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary",
                        checked ? "border-primary bg-primary/10 text-bone" : "border-line text-text-2 hover:border-line-strong",
                      )}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option.id}
                        checked={checked}
                        onChange={() => setAnswers((current) => ({ ...current, [question.id]: option.id }))}
                        className="accent-primary"
                      />
                      {option.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="font-medium text-danger">
          {error}
        </p>
      )}
      <Button type="submit" icon="dna" className="w-fit">
        Revelar meu DNA
      </Button>
    </form>
  );
}
