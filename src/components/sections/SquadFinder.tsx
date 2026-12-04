"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useApi } from "@/hooks/useApi";
import { useLocalProfile } from "@/hooks/useLocalProfile";
import { WEIGHTS } from "@/lib/domain/compatibility";
import { recordSearch, toggleSavedPartner } from "@/lib/profile";
import { catalog, squadGameList } from "@/lib/reference";
import type { MatchRequestInput, MatchResult } from "@/types/domain";
import { MatchCard } from "@/components/cards/MatchCard";
import { PlayerCardSkeleton } from "@/components/cards/PlayerCard";
import { CompatibilityBreakdown } from "@/components/data/CompatibilityBreakdown";
import { DataSourceBadge } from "@/components/layout/Badges";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { SelectField } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";

type Filters = { game: string; role: string; playstyle: string; schedule: string; language: string; rank: string; voice: string };

const ANY = { value: "any", label: "Qualquer" };
const options = (list: { id: string; label: string }[]) => [ANY, ...list.map((item) => ({ value: item.id, label: item.label }))];

export function SquadFinder() {
  const params = useSearchParams();
  const { profile, update, status: profileStatus } = useLocalProfile();
  const [filters, setFilters] = useState<Filters | null>(null);
  const [request, setRequest] = useState<MatchRequestInput | null>(null);
  const [open, setOpen] = useState<MatchResult | null>(null);
  const [message, setMessage] = useState("");
  const recorded = useRef<string>("");

  // Pré-preenche com o perfil (e com ?game=, vindo do detalhe de um jogo).
  if (filters === null && profileStatus !== "loading") {
    const gameParam = params.get("game");
    const validGame = squadGameList.some((game) => game.id === gameParam) ? gameParam : null;
    const initial: Filters = {
      game: validGame ?? (profile?.mainGame && squadGameList.some((g) => g.id === profile.mainGame) ? profile.mainGame : "valorant"),
      role: "any",
      playstyle: profile?.playstyle ?? "any",
      schedule: profile?.schedules[0] ?? "any",
      language: "any",
      rank: profile && profile.rank !== "Unranked" ? profile.rank : "any",
      voice: profile ? String(profile.voiceChat) : "any",
    };
    setFilters(initial);
    if (validGame) setRequest(toRequest(initial));
  }

  function toRequest(current: Filters): MatchRequestInput {
    return {
      game: current.game === "any" ? null : current.game,
      role: current.role,
      playstyle: current.playstyle,
      schedule: current.schedule,
      language: current.language,
      rank: current.rank,
      voiceChat: current.voice === "any" ? "any" : current.voice === "true",
      myRoles: profile?.roles ?? [],
      myLanguages: profile?.languages ?? [],
      limit: 8,
    };
  }

  const { status, data, meta, error, retry } = useApi<MatchResult[]>(request ? "/api/squads/match" : null, { method: "POST", body: request });

  // Uma busca concluída conta para o Passaporte (XP e melhor match), uma vez por resultado.
  useEffect(() => {
    if (status !== "success" || !data || !profile || !request) return;
    const key = JSON.stringify(request);
    if (recorded.current === key) return;
    recorded.current = key;
    update((current) => recordSearch(current, data[0]?.result.total ?? 0, request.game));
  }, [status, data, profile, request, update]);

  if (!filters) return null;

  const set = (key: keyof Filters) => (event: ChangeEvent<HTMLSelectElement>) => setFilters({ ...filters, [key]: event.target.value });

  function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setRequest(toRequest(filters!));
  }

  function toggle(handle: string, name: string) {
    if (!profile) return setMessage("Crie seu Passaporte para salvar parceiros.");
    const saving = !profile.savedPartners.includes(handle);
    update((current) => toggleSavedPartner(current, handle));
    setMessage(saving ? `${name} foi salvo no seu squad.` : `${name} saiu do seu squad.`);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[22rem_1fr]">
      <form onSubmit={submit} className="flex h-fit flex-col gap-4 border-2 border-line bg-surface p-5 lg:sticky lg:top-24" aria-labelledby="busca-squad">
        <h2 id="busca-squad" className="display text-4xl">
          O que você procura
        </h2>
        {!profile && profileStatus !== "loading" && (
          <p className="text-sm text-muted">
            Sem Passaporte, a busca usa só estes filtros.{" "}
            <Link href="/perfil" className="font-semibold text-primary underline underline-offset-4">
              Criar o meu
            </Link>{" "}
            melhora a nota de função e idioma.
          </p>
        )}
        <SelectField id="sq-jogo" label="Jogo" value={filters.game} onChange={set("game")} options={[ANY, ...squadGameList.map((game) => ({ value: game.id, label: game.title }))]} />
        <SelectField id="sq-funcao" label="Função que falta no time" value={filters.role} onChange={set("role")} options={options(catalog.roles)} hint="Em branco, valem as funções do seu Passaporte." />
        <SelectField id="sq-estilo" label="Estilo de jogo" value={filters.playstyle} onChange={set("playstyle")} options={options(catalog.playstyles)} />
        <SelectField id="sq-horario" label="Horário" value={filters.schedule} onChange={set("schedule")} options={options(catalog.schedules)} />
        <SelectField id="sq-idioma" label="Idioma" value={filters.language} onChange={set("language")} options={options(catalog.languages)} />
        <SelectField id="sq-rank" label="Rank" value={filters.rank} onChange={set("rank")} options={options(catalog.rankLadder)} />
        <SelectField
          id="sq-voz"
          label="Chat de voz"
          value={filters.voice}
          onChange={set("voice")}
          options={[ANY, { value: "true", label: "Com voz" }, { value: "false", label: "Só texto" }]}
        />
        <Button type="submit" icon="search">
          Encontrar meu squad
        </Button>
      </form>

      <section aria-labelledby="resultados" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="resultados" className="display text-4xl">
              Resultados
            </h2>
            <p className="text-sm text-muted">
              Pesos: jogo {WEIGHTS.game}, rank {WEIGHTS.rank}, horário {WEIGHTS.schedule}, estilo {WEIGHTS.playstyle}, função {WEIGHTS.role}, comunicação{" "}
              {WEIGHTS.communication}, reputação {WEIGHTS.reputation}.
            </p>
          </div>
          <DataSourceBadge source={meta?.source} />
        </div>

        {message && (
          <p role="status" className="border-l-4 border-primary bg-primary/10 px-4 py-3 text-sm font-medium">
            {message}
          </p>
        )}

        {status === "idle" && (
          <EmptyState icon="users" title="Monte a busca e encontre seu squad" text="Escolha o jogo e o que falta no seu time. A RIVALY compara você com cada jogador em sete fatores e mostra a conta." />
        )}
        {status === "loading" && (
          <div className="grid gap-4 xl:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <PlayerCardSkeleton key={index} />
            ))}
          </div>
        )}
        {status === "error" && <ErrorState message={error?.message ?? "Não conseguimos buscar parceiros agora."} onRetry={retry} />}
        {status === "empty" && <EmptyState icon="search" title="Ninguém por aqui" text="Nenhum jogador combina com esses filtros. Troque o jogo ou deixe algum campo como Qualquer." />}
        {status === "success" && data && (
          <ol className="grid gap-4 xl:grid-cols-2">
            {data.map((match, index) => (
              <li key={match.player.handle}>
                <MatchCard
                  match={match}
                  position={index + 1}
                  saved={profile?.savedPartners.includes(match.player.handle) ?? false}
                  onOpen={() => setOpen(match)}
                  onToggleSave={() => toggle(match.player.handle, match.player.nickname)}
                />
              </li>
            ))}
          </ol>
        )}
      </section>

      <Modal
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open ? `${open.result.total} com ${open.player.nickname}` : ""}
        description={open ? `${open.result.tier.label}. Cada fator tem um peso; a nota de 0 a 100 vira pontos.` : undefined}
        footer={
          open && (
            <>
              <ButtonLink href={`/jogadores/${open.player.handle}`} variant="secondary" icon="user">
                Ver perfil
              </ButtonLink>
              <Button onClick={() => setOpen(null)}>Fechar</Button>
            </>
          )
        }
      >
        {open && <CompatibilityBreakdown result={open.result} caption={`Compatibilidade com ${open.player.nickname}, fator por fator`} />}
      </Modal>
    </div>
  );
}
