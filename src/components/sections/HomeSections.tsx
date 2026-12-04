"use client";

import Link from "next/link";
import { useApi } from "@/hooks/useApi";
import type { GameSummary, RankingRow } from "@/types/domain";
import { GameCard, GameCardSkeleton } from "@/components/cards/GameCard";
import { RankingTable } from "@/components/data/RankingTable";
import { DataSourceBadge } from "@/components/layout/Badges";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";

/** Prévia do ranking da temporada (top 5), direto da API. */
export function RankingPreview() {
  const { status, data, meta, error, retry } = useApi<RankingRow[]>("/api/ranking?tab=players&limit=5");
  return (
    <section aria-labelledby="ranking-preview" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="ranking-preview" className="display text-5xl">
            Topo da temporada
          </h2>
          <p className="text-sm text-muted">Pontos da semana {meta?.week ? `(${meta.week})` : ""}: vitória vale 3, derrota vale 1.</p>
        </div>
        <DataSourceBadge source={meta?.source} />
      </div>
      {status === "loading" && <Skeleton className="h-72 w-full" />}
      {status === "error" && <ErrorState message={error?.message ?? "Não conseguimos carregar o ranking agora. Verifique sua conexão e tente de novo."} onRetry={retry} />}
      {status === "empty" && <EmptyState title="Temporada começando" text="Ninguém pontuou ainda nesta semana. Volte depois do primeiro duelo." />}
      {status === "success" && data && <RankingTable rows={data} kind="players" caption="Os 5 primeiros do ranking de jogadores da temporada" compact />}
      <Link href="/arena" className="inline-flex min-h-11 w-fit items-center font-semibold text-primary underline underline-offset-4 hover:text-primary-strong">
        Ver o ranking completo e duelar
      </Link>
    </section>
  );
}

/** 4 jogos em alta do catálogo (RAWG ou local). */
export function TrendingGames() {
  const { status, data, meta, error, retry } = useApi<GameSummary[]>("/api/games?pageSize=4&sort=popular");
  return (
    <section aria-labelledby="trending" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="trending" className="display text-5xl">
          Jogos em alta
        </h2>
        <DataSourceBadge source={meta?.source} note={meta?.source === "local" ? "A RAWG não respondeu ou não há chave: catálogo local." : undefined} />
      </div>
      {status === "loading" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <GameCardSkeleton key={index} />
          ))}
        </div>
      )}
      {status === "error" && <ErrorState message={error?.message ?? "Não conseguimos carregar os jogos agora."} onRetry={retry} />}
      {status === "success" && data && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.map((game, index) => (
            <li key={game.slug}>
              <GameCard game={game} priority={index === 0} />
            </li>
          ))}
        </ul>
      )}
      <Link href="/jogos" className="inline-flex min-h-11 w-fit items-center font-semibold text-primary underline underline-offset-4 hover:text-primary-strong">
        Explorar o catálogo
      </Link>
    </section>
  );
}
