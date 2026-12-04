"use client";

import { useState } from "react";
import { useApi } from "@/hooks/useApi";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useLocalProfile } from "@/hooks/useLocalProfile";
import { profileQuery } from "@/lib/profile";
import { catalog, squadGameList } from "@/lib/reference";
import type { ClanSummary } from "@/types/domain";
import { ClanCard } from "@/components/cards/ClanCard";
import { DataSourceBadge } from "@/components/layout/Badges";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { SelectField, TextField } from "@/components/ui/Field";

export function ClansBrowser() {
  const { profile, status: profileStatus } = useLocalProfile();
  const [search, setSearch] = useState("");
  const [focus, setFocus] = useState("");
  const [policy, setPolicy] = useState("");
  const debounced = useDebouncedValue(search.trim(), 300);

  const query = new URLSearchParams();
  if (debounced) query.set("search", debounced);
  if (focus) query.set("focus", focus);
  if (policy) query.set("policy", policy);
  const extra = profileQuery(profile);
  // Espera ler o perfil antes de buscar, para não buscar duas vezes.
  const url = profileStatus === "loading" ? null : `/api/clans?${query.toString()}${extra ? `&${extra}` : ""}`;
  const { status, data, meta, error, retry } = useApi<ClanSummary[]>(url);

  return (
    <div className="flex flex-col gap-6">
      <form role="search" className="grid gap-4 md:grid-cols-3" onSubmit={(event) => event.preventDefault()}>
        <TextField id="cla-busca" label="Buscar clã" type="search" placeholder="Nome ou tag" maxLength={30} value={search} onChange={(event) => setSearch(event.target.value)} />
        <SelectField
          id="cla-foco"
          label="Jogo foco"
          value={focus}
          onChange={(event) => setFocus(event.target.value)}
          options={[{ value: "", label: "Todos" }, ...squadGameList.map((game) => ({ value: game.id, label: game.title }))]}
        />
        <SelectField
          id="cla-politica"
          label="Como entrar"
          value={policy}
          onChange={(event) => setPolicy(event.target.value)}
          options={[{ value: "", label: "Qualquer" }, ...Object.entries(catalog.clanPolicies).map(([id, item]) => ({ value: id, label: item.label }))]}
        />
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{profile ? "Ordenados pela compatibilidade com você." : "Crie seu Passaporte para ver a compatibilidade de cada clã com você."}</p>
        <DataSourceBadge source={meta?.source} />
      </div>

      {(status === "loading" || status === "idle") && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-72" />
          ))}
        </div>
      )}
      {status === "error" && <ErrorState message={error?.message ?? "Não conseguimos carregar os clãs agora."} onRetry={retry} />}
      {status === "empty" && <EmptyState icon="shield" title="Nenhum clã com esses filtros" text="Tire um filtro ou busque por outra tag." />}
      {status === "success" && data && (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((clan) => (
            <li key={clan.tag}>
              <ClanCard clan={clan} isMine={profile?.clan?.tag === clan.tag} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
