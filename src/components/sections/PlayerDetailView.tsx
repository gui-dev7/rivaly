"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useApi } from "@/hooks/useApi";
import { useLocalProfile } from "@/hooks/useLocalProfile";
import { profileQuery, toggleSavedPartner } from "@/lib/profile";
import { gameById, languageLabel, playstyleLabel, rankLabel, regionLabel, roleLabel, scheduleLabel } from "@/lib/reference";
import type { PlayerDetail } from "@/types/domain";
import { Avatar } from "@/components/data/Avatar";
import { CompatibilityBreakdown } from "@/components/data/CompatibilityBreakdown";
import { DataSourceBadge } from "@/components/layout/Badges";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";

const ROLE_IN_CLAN = { leader: "Líder", officer: "Oficial", member: "Membro" } as const;

export function PlayerDetailView({ handle }: { handle: string }) {
  const { profile, update, status: profileStatus } = useLocalProfile();
  const url = profileStatus === "loading" ? null : `/api/players/${handle}${profile ? `?${profileQuery(profile)}` : ""}`;
  const { status, data: player, meta, error, retry } = useApi<PlayerDetail>(url);
  const [message, setMessage] = useState("");

  if (status === "loading" || status === "idle") {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (status === "error" || !player) return <ErrorState message={error?.message ?? "Não conseguimos carregar este jogador."} onRetry={retry} />;

  const saved = profile?.savedPartners.includes(player.handle) ?? false;

  return (
    <article className="flex flex-col gap-10">
      <header className="grid gap-6 border-b-2 border-line pb-8 md:grid-cols-[auto_1fr_auto] md:items-center">
        <Avatar name={player.nickname} size={112} />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Passaporte Gamer</p>
          <h1 className="display text-6xl md:text-7xl">{player.nickname}</h1>
          <p className="mt-2 text-text-2">
            {regionLabel(player.region)} · {rankLabel(player.rank)} · {playstyleLabel(player.playstyle)}
            {player.clan && (
              <>
                {" · "}
                <Link href={`/clas/${player.clan.tag.toLowerCase()}`} className="font-semibold text-primary hover:text-primary-strong">
                  {ROLE_IN_CLAN[player.clan.role]} do [{player.clan.tag}]
                </Link>
              </>
            )}
          </p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <DataSourceBadge source={meta?.source} />
          <div className="flex flex-wrap gap-2">
            <Button
              variant={saved ? "ghost" : "secondary"}
              icon={saved ? "check" : "plus"}
              aria-pressed={saved}
              onClick={() => {
                if (!profile) return setMessage("Crie seu Passaporte para salvar parceiros.");
                update((current) => toggleSavedPartner(current, player.handle));
                setMessage(saved ? `${player.nickname} saiu do seu squad.` : `${player.nickname} foi salvo no seu squad.`);
              }}
            >
              {saved ? "Parceiro salvo" : "Salvar parceiro"}
            </Button>
            <ButtonLink href={`/arena?desafiar=${player.handle}#duelo`} icon="target">
              Desafiar na Arena
            </ButtonLink>
          </div>
        </div>
      </header>

      {message && (
        <p role="status" className="border-l-4 border-primary bg-primary/10 px-4 py-3 text-sm font-medium">
          {message}
        </p>
      )}

      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <section aria-labelledby="perfil-jogador" className="flex flex-col gap-5">
          <h2 id="perfil-jogador" className="display text-4xl">
            Como joga
          </h2>
          <p className="max-w-prose text-lg text-text-2">“{player.bio}”</p>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Info term="Funções">
              <span className="flex flex-wrap gap-1.5">
                {player.roles.map((role) => (
                  <Badge key={role}>{roleLabel(role)}</Badge>
                ))}
              </span>
            </Info>
            <Info term="Horários">{player.schedules.map(scheduleLabel).join(", ")}</Info>
            <Info term="Idiomas">{player.languages.map(languageLabel).join(", ")}</Info>
            <Info term="Voz">{player.voiceChat ? "Usa chat de voz" : "Prefere texto"}</Info>
            <Info term="Reputação">{player.reputation} / 100</Info>
            <Info term="Partidas">{player.matches.toLocaleString("pt-BR")}</Info>
          </dl>
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">Jogos</h3>
            <ul className="flex flex-wrap gap-2">
              {player.games.map((id) => {
                const game = gameById(id);
                return (
                  <li key={id}>
                    <Link href={`/jogos/${game?.rawgSlug ?? id}`} className="inline-flex min-h-11 items-center border-2 border-line px-3 text-sm hover:border-primary hover:text-primary">
                      {game?.title ?? id}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="border-2 border-line bg-surface p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">Rating de Arena</p>
            <p className="display text-6xl text-primary tabular">{player.rating}</p>
            <p className="text-sm text-text-2">{player.tier.label}</p>
            <details className="mt-3">
              <summary className="min-h-11 cursor-pointer content-center font-semibold">Ver a conta do rating</summary>
              <ul className="mt-2 flex flex-col gap-1 text-sm text-text-2">
                {player.ratingBreakdown.map((part) => (
                  <li key={part.label} className="flex justify-between gap-3 tabular">
                    <span>{part.label}</span>
                    <span>{part.value >= 0 ? `+${part.value}` : part.value}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-3 border-t border-line pt-1 font-bold tabular text-bone">
                  <span>Total</span>
                  <span>{player.rating}</span>
                </li>
              </ul>
            </details>
          </div>
        </section>

        <section aria-labelledby="compat" className="flex flex-col gap-4">
          <h2 id="compat" className="display text-4xl">
            Vocês combinam?
          </h2>
          {player.compatibilityResult ? (
            <>
              <p className="text-lg">
                <b className="display text-5xl text-primary tabular">{player.compatibilityResult.total}</b> de 100 · {player.compatibilityResult.tier.label}
              </p>
              <CompatibilityBreakdown result={player.compatibilityResult} caption={`Sua compatibilidade com ${player.nickname}, fator por fator`} />
            </>
          ) : (
            <EmptyState
              icon="id"
              title="Crie seu Passaporte para comparar"
              text="A compatibilidade compara o seu jogo principal, rank, horário, estilo, função, idioma e voz com os de cada jogador."
              action={
                <ButtonLink href="/perfil" icon="id">
                  Criar meu Passaporte
                </ButtonLink>
              }
            />
          )}
        </section>
      </div>
    </article>
  );
}

function Info({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-muted">{term}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  );
}
