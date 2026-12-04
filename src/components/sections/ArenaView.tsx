"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useApi } from "@/hooks/useApi";
import { useLocalProfile } from "@/hooks/useLocalProfile";
import { ELO, arenaTierFor, seasonPoints, tierProgress, type DuelOutcome } from "@/lib/domain/elo";
import { currentWeekKey, isoWeek } from "@/lib/domain/rng";
import { duelPreviewFor, playDuel, profileQuery } from "@/lib/profile";
import { catalog, squadGameList } from "@/lib/reference";
import type { PlayerSummary, Profile, RankingRow } from "@/types/domain";
import { PlayerCard } from "@/components/cards/PlayerCard";
import { RankingTable } from "@/components/data/RankingTable";
import { WinChancePanel } from "@/components/data/WinChancePanel";
import { DataSourceBadge } from "@/components/layout/Badges";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, Meter, Skeleton } from "@/components/ui/Feedback";
import { SelectField } from "@/components/ui/Field";
import { Tabs, tabPanelProps } from "@/components/ui/Tabs";
import { ProfileGate } from "./ProfileGate";

type Tab = "players" | "clans";

/** Pontos da temporada (semana ISO atual) a partir do histórico local. */
function mySeason(profile: Profile) {
  const week = currentWeekKey();
  const thisWeek = profile.arena.history.filter((match) => isoWeek(new Date(match.at)).key === week);
  const wins = thisWeek.filter((match) => match.won).length;
  const losses = thisWeek.length - wins;
  return { wins, losses, points: seasonPoints(wins, losses) };
}

export function ArenaView() {
  return (
    <div className="flex flex-col gap-14">
      <RankingSection />
      <section aria-labelledby="duelo" className="flex flex-col gap-4">
        <h2 id="duelo" className="display text-5xl">
          Duelo
        </h2>
        <ProfileGate why="Para duelar, a Arena precisa do seu rating, que fica no Passaporte.">{(profile) => <DuelSection profile={profile} />}</ProfileGate>
      </section>
      <RulesSection />
    </div>
  );
}

/* ============================================================
   RANKING (a tabela de pontuação)
   ============================================================ */

function RankingSection() {
  const [tab, setTab] = useState<Tab>("players");
  const [game, setGame] = useState("");
  const { profile } = useLocalProfile();
  const { status, data, meta, error, retry } = useApi<RankingRow[]>(`/api/ranking?tab=${tab}${game ? `&game=${game}` : ""}`);

  // O perfil é local: a linha da pessoa entra aqui, no navegador.
  const rows = useMemo(() => {
    if (!data) return null;
    if (tab === "clans" || !profile) return data;
    if (game && !profile.games.includes(game) && profile.mainGame !== game) return data;
    const season = mySeason(profile);
    const me: Omit<RankingRow, "position"> = {
      id: "self",
      name: profile.nick,
      rating: profile.arena.rating,
      tier: arenaTierFor(profile.arena.rating, catalog.arenaTiers),
      ...season,
      clanTag: profile.clan?.tag ?? null,
    };
    return [...data, me]
      .sort((a, b) => b.points - a.points || b.rating - a.rating)
      .map((row, index) => ({ ...row, position: index + 1 }));
  }, [data, profile, tab, game]);

  const myRow = rows?.find((row) => row.id === "self");
  const myClanRow = tab === "clans" && profile?.clan ? rows?.find((row) => row.tag === profile.clan?.tag) : undefined;

  return (
    <section aria-labelledby="ranking" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="ranking" className="display text-5xl">
            Ranking da temporada
          </h2>
          <p className="text-sm text-muted">
            Temporada {meta?.week ?? currentWeekKey()} · vitória 3 pontos, derrota 1 · empate desfeito pelo rating.
          </p>
        </div>
        <DataSourceBadge source={meta?.source} />
      </div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <Tabs
          label="Ranking"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "players", label: "Jogadores" },
            { id: "clans", label: "Clãs" },
          ]}
        />
        <SelectField
          id="ranking-jogo"
          label="Filtrar por jogo"
          className="md:w-64"
          value={game}
          onChange={(event) => setGame(event.target.value)}
          options={[{ value: "", label: "Todos os jogos" }, ...squadGameList.map((item) => ({ value: item.id, label: item.title }))]}
        />
      </div>
      <div {...tabPanelProps(tab === "players" ? "Ranking de jogadores" : "Ranking de clãs")}>
        {status === "loading" && <Skeleton className="h-96 w-full" />}
        {status === "error" && <ErrorState message={error?.message ?? "Não conseguimos carregar o ranking agora. Verifique sua conexão e tente de novo."} onRetry={retry} />}
        {status === "empty" && <EmptyState title="Ninguém neste filtro" text="Nenhum jogador ou clã joga esse jogo na comunidade. Escolha outro." />}
        {status === "success" && rows && (
          <>
            {myRow && (
              <p className="mb-3 text-sm text-text-2">
                Você está em <b className="text-primary">{myRow.position}º</b> de {rows.length}, com {myRow.points} pontos nesta temporada.
              </p>
            )}
            <RankingTable
              rows={rows}
              kind={tab}
              caption={tab === "players" ? "Ranking de jogadores da temporada" : "Ranking de clãs da temporada"}
              highlightId={tab === "players" ? "self" : myClanRow?.id}
            />
          </>
        )}
      </div>
    </section>
  );
}

/* ============================================================
   DUELO
   ============================================================ */

function DuelSection({ profile }: { profile: Profile }) {
  const params = useSearchParams();
  const { update } = useLocalProfile();
  const { status, data, error, retry } = useApi<PlayerSummary[]>(`/api/players?limit=40&${profileQuery(profile)}`);
  const [chosen, setChosen] = useState<string>(params.get("desafiar") ?? "");
  const [outcome, setOutcome] = useState<{ handle: string; outcome: DuelOutcome } | null>(null);

  // Adversários mais próximos do seu rating primeiro (duelos equilibrados).
  const opponents = useMemo(
    () => [...(data ?? [])].sort((a, b) => Math.abs(a.rating - profile.arena.rating) - Math.abs(b.rating - profile.arena.rating)),
    [data, profile.arena.rating],
  );
  const opponent = opponents.find((player) => player.handle === chosen) ?? null;
  const preview = opponent ? duelPreviewFor(profile, opponent.rating) : null;
  const progress = tierProgress(profile.arena.rating, catalog.arenaTiers);

  function accept() {
    if (!opponent) return;
    // update() aplica a mudança na hora; o resultado sai pelo "holder".
    const holder: { outcome: DuelOutcome | null } = { outcome: null };
    update((current) => {
      const played = playDuel(current, { handle: opponent.handle, name: opponent.nickname, rating: opponent.rating });
      holder.outcome = played.outcome;
      return played.profile;
    });
    if (holder.outcome) setOutcome({ handle: opponent.handle, outcome: holder.outcome });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
      <div className="flex flex-col gap-5">
        <div className="border-2 border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Seu rating</p>
          <p className="display text-7xl text-primary tabular">{profile.arena.rating}</p>
          <p className="text-sm text-text-2">
            {progress.tier.label} · {profile.arena.wins}V {profile.arena.losses}D · pico {profile.arena.peak}
          </p>
          <Meter value={progress.percent} className="mt-3" label={progress.next ? `Progresso até ${progress.next.label}` : "Tier máximo"} />
          <p className="mt-2 text-xs text-muted">{progress.next ? `Faltam ${progress.remaining} para ${progress.next.label}.` : "Você está no tier mais alto."}</p>
        </div>

        {status === "loading" && <Skeleton className="h-24 w-full" />}
        {status === "error" && <ErrorState message={error?.message ?? "Não conseguimos carregar os adversários."} onRetry={retry} />}
        {status === "success" && (
          <SelectField
            id="adversario"
            label="Escolha o adversário"
            hint="Os mais próximos do seu rating aparecem primeiro."
            value={chosen}
            onChange={(event) => {
              setChosen(event.target.value);
              setOutcome(null);
            }}
            options={[
              { value: "", label: "Selecione um jogador" },
              ...opponents.map((player) => ({ value: player.handle, label: `${player.nickname} · ${player.rating} (${player.tier.label})` })),
            ]}
          />
        )}

        {status === "success" && (
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Duelos mais equilibrados para você</h3>
            <ul className="grid gap-3">
              {opponents.slice(0, 3).map((player) => (
                <li key={player.handle}>
                  <PlayerCard
                    player={player}
                    actions={
                      <Button
                        size="sm"
                        variant={chosen === player.handle ? "primary" : "secondary"}
                        icon="target"
                        aria-pressed={chosen === player.handle}
                        onClick={() => {
                          setChosen(player.handle);
                          setOutcome(null);
                        }}
                      >
                        {chosen === player.handle ? "Adversário escolhido" : "Escolher adversário"}
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        )}

        <History profile={profile} />
      </div>

      <div className="flex flex-col gap-4 border-2 border-line bg-surface p-5">
        {!opponent || !preview ? (
          <EmptyState icon="target" title="Escolha um adversário" text="Antes de aceitar, você vê a chance de vitória e quanto rating ganha ou perde em cada cenário." />
        ) : (
          <>
            <h3 className="display text-4xl">Você × {opponent.nickname}</h3>
            <WinChancePanel preview={preview} opponentName={opponent.nickname} outcome={outcome?.handle === opponent.handle ? outcome.outcome : null} />
            {outcome?.handle === opponent.handle ? (
              <Button variant="secondary" onClick={() => setOutcome(null)} icon="target">
                Ver a próxima partida contra {opponent.nickname}
              </Button>
            ) : (
              <Button onClick={accept} icon="zap">
                Aceitar duelo
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function History({ profile }: { profile: Profile }) {
  const history = profile.arena.history.slice(0, 6);
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">Últimas partidas</h3>
      {history.length === 0 ? (
        <p className="text-sm text-text-2">Nenhum duelo ainda. O primeiro vale com K = {ELO.kNew}: o rating anda rápido.</p>
      ) : (
        <ul className="flex flex-col">
          {history.map((match) => (
            <li key={match.id} className="flex items-center justify-between gap-3 border-b border-line-soft py-2 text-sm">
              <span>
                <b className={match.won ? "text-success" : "text-danger"}>{match.won ? "V" : "D"}</b> contra {match.opponent.name} · {match.score}
              </span>
              <span className="tabular text-text-2">
                {match.before} → {match.after}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ============================================================
   COMO O RATING FUNCIONA
   ============================================================ */

function RulesSection() {
  return (
    <section aria-labelledby="regras" className="flex flex-col gap-3">
      <h2 id="regras" className="display text-5xl">
        Como o rating funciona
      </h2>
      {[
        {
          title: "Chance de vitória (expectativa do Elo)",
          body: "E = 1 / (1 + 10^((Rb − Ra) / 400)). Com 400 pontos a mais, sua chance passa de 90%. Ratings iguais dão 50%.",
        },
        {
          title: "Quanto o rating muda",
          body: `ΔR = K × (S − E), com S = 1 na vitória e 0 na derrota. K = ${ELO.kNew} nas ${ELO.newMatches} primeiras partidas e ${ELO.kSettled} depois. O rating nunca cai abaixo de ${ELO.floor}.`,
        },
        {
          title: "Resultado sem trapaça e sem sorte escondida",
          body: "Um número é sorteado de forma determinística (semente: seu apelido, o adversário, o nº da partida e a semana). Se for menor que a sua chance, você vence. A mesma partida sempre dá o mesmo resultado, e a conta aparece na tela.",
        },
        {
          title: "Temporada e bônus de equilíbrio",
          body: "A temporada é a semana ISO: vitória vale 3 pontos, derrota 1. O bônus de equilíbrio dá até 40 XP: B(p) = 40 × 4p(1 − p), máximo com 50% de chance. Atropelar alguém muito mais fraco não rende extra.",
        },
      ].map((item, index) => (
        <details key={item.title} open={index === 0} className="border-2 border-line bg-surface p-4 open:border-line-strong">
          <summary className="min-h-11 cursor-pointer content-center text-lg font-bold">{item.title}</summary>
          <p className="mt-2 max-w-prose leading-relaxed text-text-2">{item.body}</p>
        </details>
      ))}
    </section>
  );
}
