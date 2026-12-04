"use client";

import { useState, type FormEvent } from "react";
import type { NewProfileInput } from "@/lib/profile";
import { catalog, squadGameList } from "@/lib/reference";
import { ProfileFormSchema } from "@/lib/validation/schemas";
import { Button } from "@/components/ui/Button";
import { ChipGroup, SelectField, TextArea, TextField } from "@/components/ui/Field";

/** A ordem dos campos na tela: o foco vai para o primeiro com erro. */
const FIELD_ORDER = ["nick", "mainGame", "games", "roles", "playstyle", "schedules", "rank", "languages", "voiceChat", "bio"] as const;
type FieldName = (typeof FIELD_ORDER)[number];
const FIELD_ID: Record<FieldName, string> = {
  nick: "pf-nick",
  mainGame: "pf-main",
  games: "pf-games",
  roles: "pf-roles",
  playstyle: "pf-style",
  schedules: "pf-schedules",
  rank: "pf-rank",
  languages: "pf-langs",
  voiceChat: "pf-voice",
  bio: "pf-bio",
};

const EMPTY: NewProfileInput = {
  nick: "",
  mainGame: "",
  games: [],
  roles: [],
  playstyle: "balanced",
  schedules: [],
  rank: "Unranked",
  languages: ["pt"],
  voiceChat: true,
  bio: "",
};

const opts = (list: { id: string; label: string }[]) => list.map((item) => ({ value: item.id, label: item.label }));

/**
 * Formulário do Passaporte (criar e editar). Valida com o mesmo schema do
 * zod usado pelo storage, mostra o erro embaixo de cada campo
 * (aria-invalid + aria-describedby) e leva o foco ao primeiro erro.
 */
export function ProfileForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: NewProfileInput;
  submitLabel: string;
  onSubmit: (data: NewProfileInput) => boolean;
}) {
  const [values, setValues] = useState<NewProfileInput>(initial ?? EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [status, setStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const set = <K extends keyof NewProfileInput>(key: K, value: NewProfileInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key as FieldName]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = ProfileFormSchema.safeParse({ ...values, mainGame: values.mainGame || undefined });
    if (!parsed.success) {
      const next: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as FieldName;
        next[field] ??= issue.message;
      }
      setErrors(next);
      setStatus({ tone: "error", text: `Revise ${Object.keys(next).length === 1 ? "o campo marcado" : "os campos marcados"}: cada um diz o que ajustar.` });
      const first = FIELD_ORDER.find((field) => next[field]);
      if (first) {
        const node = document.getElementById(FIELD_ID[first]);
        const focusable = node?.matches("input, select, textarea") ? node : node?.querySelector<HTMLElement>("input, select, textarea");
        focusable?.focus();
      }
      return;
    }
    setErrors({});
    // O jogo principal sempre entra na lista de jogos.
    const data = { ...parsed.data, games: [...new Set([parsed.data.mainGame, ...parsed.data.games])] };
    const ok = onSubmit(data);
    setStatus(ok ? { tone: "success", text: "Passaporte salvo." } : { tone: "error", text: "O navegador não deixou salvar. Libere o armazenamento do site e tente de novo." });
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6" aria-labelledby="form-passaporte">
      <h2 id="form-passaporte" className="sr-only">
        Dados do Passaporte
      </h2>
      <div className="grid gap-5 md:grid-cols-2">
        <TextField
          id={FIELD_ID.nick}
          label="Apelido"
          hint="De 3 a 18 caracteres. É assim que a comunidade vai te ver."
          error={errors.nick}
          value={values.nick}
          maxLength={18}
          autoComplete="nickname"
          onChange={(event) => set("nick", event.target.value)}
        />
        <SelectField
          id={FIELD_ID.mainGame}
          label="Jogo principal"
          error={errors.mainGame}
          value={values.mainGame ?? ""}
          onChange={(event) => set("mainGame", event.target.value)}
          options={[{ value: "", label: "Escolha um jogo" }, ...squadGameList.map((game) => ({ value: game.id, label: game.title }))]}
        />
      </div>

      <ChipGroup
        id={FIELD_ID.games}
        legend="Outros jogos que você joga"
        hint="Até 12. Eles contam para a compatibilidade e para os clãs."
        error={errors.games}
        options={squadGameList.map((game) => ({ value: game.id, label: game.title }))}
        value={values.games}
        onChange={(next) => set("games", next)}
        max={12}
      />

      <ChipGroup
        id={FIELD_ID.roles}
        legend="Funções no time"
        hint="Até 3. O Squad Finder procura quem completa essas funções."
        error={errors.roles}
        options={opts(catalog.roles)}
        value={values.roles}
        onChange={(next) => set("roles", next)}
        max={3}
      />

      <div className="grid gap-5 md:grid-cols-2">
        <SelectField id={FIELD_ID.playstyle} label="Estilo de jogo" error={errors.playstyle} value={values.playstyle} onChange={(event) => set("playstyle", event.target.value)} options={opts(catalog.playstyles)} />
        <SelectField id={FIELD_ID.rank} label="Rank (escada universal)" error={errors.rank} value={values.rank} onChange={(event) => set("rank", event.target.value)} options={opts(catalog.rankLadder)} />
      </div>

      <ChipGroup
        id={FIELD_ID.schedules}
        legend="Quando você joga"
        error={errors.schedules}
        options={catalog.schedules.map((slot) => ({ value: slot.id, label: `${slot.label} (${slot.hint})` }))}
        value={values.schedules}
        onChange={(next) => set("schedules", next)}
      />

      <ChipGroup id={FIELD_ID.languages} legend="Idiomas" error={errors.languages} options={opts(catalog.languages)} value={values.languages} onChange={(next) => set("languages", next)} />

      <label htmlFor={FIELD_ID.voiceChat} className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
        <input id={FIELD_ID.voiceChat} type="checkbox" className="size-5 accent-primary" checked={values.voiceChat} onChange={(event) => set("voiceChat", event.target.checked)} />
        <span className="font-semibold">Uso chat de voz</span>
      </label>

      <TextArea
        id={FIELD_ID.bio}
        label="Bio (opcional)"
        hint="Até 160 caracteres. Conte como você joga."
        error={errors.bio}
        maxLength={160}
        value={values.bio}
        onChange={(event) => set("bio", event.target.value)}
      />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" icon="check">
          {submitLabel}
        </Button>
        {status && (
          <p role={status.tone === "error" ? "alert" : "status"} className={status.tone === "error" ? "font-medium text-danger" : "font-medium text-success"}>
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
}
