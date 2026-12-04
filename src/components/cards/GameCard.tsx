import Link from "next/link";
import type { GameSummary } from "@/types/domain";
import { GameArt } from "@/components/data/GameArt";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

/** Card de jogo: capa, ano, gêneros, plataformas, nota e "adicionar à biblioteca". */
export function GameCard({
  game,
  inLibrary = false,
  onAdd,
  priority = false,
}: {
  game: GameSummary;
  inLibrary?: boolean;
  onAdd?: () => void;
  priority?: boolean;
}) {
  const year = game.released?.slice(0, 4);
  return (
    <article className="group flex h-full flex-col border-2 border-line bg-surface transition-colors hover:border-line-strong motion-safe:animate-rise">
      <Link href={`/jogos/${game.slug}`} className="relative block" aria-label={`Ver detalhes de ${game.name}`}>
        <GameArt name={game.name} image={game.image} art={game.art} priority={priority} className="aspect-[3/2] w-full" />
        {game.squadGameId && (
          <span className="absolute top-2 left-2">
            <Badge tone="solid">Tem squad</Badge>
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="text-lg leading-tight font-bold">
            <Link href={`/jogos/${game.slug}`} className="hover:text-primary">
              {game.name}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-muted">
            {[year, game.genres.slice(0, 2).join(" · ")].filter(Boolean).join(" · ") || "Sem dados de lançamento"}
          </p>
        </div>
        {game.platforms.length > 0 && <p className="text-xs uppercase tracking-wider text-faint">{game.platforms.slice(0, 4).join(" / ")}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <span className="tabular text-sm text-text-2">
            {game.metacritic ? (
              <>
                <span className="font-bold text-primary">{game.metacritic}</span> Metacritic
              </>
            ) : game.rating ? (
              <>
                <span className="font-bold text-primary">{game.rating.toLocaleString("pt-BR")}</span> / 5 RAWG
              </>
            ) : (
              <span className="text-faint">Sem nota</span>
            )}
          </span>
          {onAdd && (
            <Button size="sm" variant={inLibrary ? "ghost" : "secondary"} icon={inLibrary ? "check" : "plus"} onClick={onAdd} disabled={inLibrary} aria-label={inLibrary ? `${game.name} já está na sua biblioteca` : `Adicionar ${game.name} à biblioteca`}>
              {inLibrary ? "Na biblioteca" : "Adicionar"}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export function GameCardSkeleton() {
  return (
    <div className="flex flex-col border-2 border-line bg-surface" aria-hidden="true">
      <div className="aspect-[3/2] w-full bg-surface-2" />
      <div className="flex flex-col gap-2 p-4">
        <div className="h-5 w-3/4 bg-surface-2" />
        <div className="h-4 w-1/2 bg-surface-2" />
        <div className="mt-4 h-9 w-full bg-surface-2" />
      </div>
    </div>
  );
}
