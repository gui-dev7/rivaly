"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useApi } from "@/hooks/useApi";
import { useLocalProfile } from "@/hooks/useLocalProfile";
import { addToLibrary, profileQuery } from "@/lib/profile";
import { gameTitle } from "@/lib/reference";
import type { GameDetail, PlayerSummary } from "@/types/domain";
import { PlayerCard, PlayerCardSkeleton } from "@/components/cards/PlayerCard";
import { GameArt } from "@/components/data/GameArt";
import { DataSourceBadge } from "@/components/layout/Badges";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ErrorState, Skeleton } from "@/components/ui/Feedback";

export function GameDetailView({ slug }: { slug: string }) {
  const { status, data: game, meta, error, retry } = useApi<GameDetail>(`/api/games/${slug}`);
  const { profile, update } = useLocalProfile();
  const [message, setMessage] = useState("");

  if (status === "loading" || status === "idle") {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="aspect-[21/9] w-full" />
        <Skeleton className="h-14 w-2/3" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }
  if (status === "error" || !game) {
    return <ErrorState message={error?.message ?? "Não conseguimos carregar este jogo agora."} onRetry={retry} />;
  }

  const inLibrary = profile?.library.some((entry) => entry.slug === game.slug) ?? false;
  const add = () => {
    if (!profile) return setMessage("Crie seu Passaporte para montar a biblioteca.");
    const result = update((current) => addToLibrary(current, game));
    setMessage(result.ok ? `${game.name} entrou na sua biblioteca. +50 XP.` : "Não deu para salvar agora. Tente de novo.");
  };

  return (
    <article className="flex flex-col gap-10">
      <div className="relative">
        <GameArt name={game.name} image={game.image} art={game.art} priority sizes="100vw" className="aspect-[16/9] w-full border-2 border-line md:aspect-[21/9]" />
      </div>

      <header className="grid gap-6 border-b-2 border-line pb-8 lg:grid-cols-[2fr_1fr]">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Jogo</p>
          <h1 className="display text-6xl md:text-7xl">{game.name}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {game.genres.map((genre) => (
              <Badge key={genre}>{genre}</Badge>
            ))}
            {game.squadGameId && <Badge tone="solid">Tem squad na RIVALY</Badge>}
          </div>
        </div>
        <div className="flex flex-col gap-3 lg:items-end">
          <DataSourceBadge source={meta?.source} />
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <Button icon={inLibrary ? "check" : "plus"} variant={inLibrary ? "ghost" : "primary"} disabled={inLibrary} onClick={add}>
              {inLibrary ? "Na sua biblioteca" : "Adicionar à biblioteca"}
            </Button>
            {game.squadGameId && (
              <ButtonLink href={`/squads?game=${game.squadGameId}`} variant="secondary" icon="users">
                Encontrar squad para este jogo
              </ButtonLink>
            )}
          </div>
        </div>
      </header>

      {message && (
        <p role="status" className="border-l-4 border-primary bg-primary/10 px-4 py-3 text-sm font-medium">
          {message}
        </p>
      )}

      <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="sobre-jogo">
          <h2 id="sobre-jogo" className="display text-4xl">
            Sobre o jogo
          </h2>
          <div className="mt-3 flex max-w-prose flex-col gap-3 leading-relaxed whitespace-pre-line text-text-2">{game.description}</div>
          {meta?.source === "rawg" && <p className="mt-3 text-xs text-faint">Descrição fornecida pela RAWG (pode estar em inglês).</p>}
        </section>
        <dl className="grid h-fit grid-cols-2 gap-px border-2 border-line bg-line">
          <Fact term="Lançamento" value={game.released ? game.released.split("-").reverse().join("/") : "—"} />
          <Fact term="Nota" value={game.metacritic ? `${game.metacritic} Metacritic` : game.rating ? `${game.rating.toLocaleString("pt-BR")} / 5` : "—"} />
          <Fact term="Plataformas" value={game.platforms.join(", ") || "—"} wide />
          <Fact term="Desenvolvedora" value={game.developers.join(", ") || "—"} wide />
          <Fact term="Tempo médio" value={game.playtime ? `${game.playtime} h` : "—"} />
          <Fact
            term="Site"
            value={
              game.website ? (
                <a href={game.website} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                  Abrir
                </a>
              ) : (
                "—"
              )
            }
          />
        </dl>
      </div>

      {game.squadGameId && <PlayersOfGame gameId={game.squadGameId} query={profileQuery(profile)} />}

      <p className="text-sm text-muted">
        Dados de jogos:{" "}
        <a href="https://rawg.io" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">
          RAWG
        </a>
        . <Link href="/jogos" className="underline underline-offset-4 hover:text-primary">Voltar ao catálogo</Link>
      </p>
    </article>
  );
}

function Fact({ term, value, wide = false }: { term: string; value: ReactNode; wide?: boolean }) {
  return (
    <div className={`bg-surface p-4 ${wide ? "col-span-2" : ""}`}>
      <dt className="text-xs uppercase tracking-wider text-muted">{term}</dt>
      <dd className="mt-1 font-semibold">{value}</dd>
    </div>
  );
}

/** Jogadores semeados que jogam este jogo (API simulada). */
function PlayersOfGame({ gameId, query }: { gameId: string; query: string }) {
  const { status, data, error, retry } = useApi<PlayerSummary[]>(`/api/players?game=${gameId}&limit=6${query ? `&${query}` : ""}`);
  return (
    <section aria-labelledby="quem-joga" className="flex flex-col gap-4">
      <h2 id="quem-joga" className="display text-4xl">
        Quem joga {gameTitle(gameId)}
      </h2>
      {status === "loading" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <PlayerCardSkeleton key={index} />
          ))}
        </div>
      )}
      {status === "error" && <ErrorState message={error?.message ?? "Não conseguimos carregar os jogadores."} onRetry={retry} />}
      {status === "empty" && <p className="text-text-2">Ninguém da comunidade joga este jogo ainda.</p>}
      {status === "success" && data && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((player) => (
            <li key={player.handle}>
              <PlayerCard player={player} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
