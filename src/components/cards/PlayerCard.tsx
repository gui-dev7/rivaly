import Link from "next/link";
import type { ReactNode } from "react";
import type { PlayerSummary } from "@/types/domain";
import { gameTitle, playstyleLabel, rankLabel, roleLabel } from "@/lib/reference";
import { tierFor } from "@/lib/domain/compatibility";
import { Avatar } from "@/components/data/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Meter } from "@/components/ui/Feedback";

/** Card de jogador da comunidade simulada. */
export function PlayerCard({ player, actions }: { player: PlayerSummary; actions?: ReactNode }) {
  return (
    <article className="flex h-full flex-col gap-4 border-2 border-line bg-surface p-4 motion-safe:animate-rise">
      <div className="flex items-start gap-3">
        <Avatar name={player.nickname} size={52} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-tight font-bold break-words">
            <Link href={`/jogadores/${player.handle}`} className="hover:text-primary">
              {player.nickname}
            </Link>
            {player.clanTag && <span className="ml-2 text-sm font-semibold text-primary">[{player.clanTag}]</span>}
          </h3>
          <p className="text-sm text-muted">
            {rankLabel(player.rank)} · {playstyleLabel(player.playstyle)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="display text-3xl leading-none text-bone tabular">{player.rating}</p>
          <p className="text-[0.6875rem] uppercase tracking-wider text-muted">{player.tier.label}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {player.roles.map((role) => (
          <Badge key={role}>{roleLabel(role)}</Badge>
        ))}
      </div>
      <p className="text-sm text-text-2">{player.games.slice(0, 3).map(gameTitle).join(" · ")}</p>
      {player.compatibility !== undefined && (
        <div className="flex flex-col gap-1.5">
          <p className="flex justify-between text-sm">
            <span className="text-muted">Compatibilidade com você</span>
            <span className="font-bold text-primary tabular">{player.compatibility}%</span>
          </p>
          <Meter value={player.compatibility} label={`Compatibilidade com ${player.nickname}: ${player.compatibility}%, ${tierFor(player.compatibility).label}`} />
        </div>
      )}
      {actions && <div className="mt-auto flex flex-wrap gap-2 pt-2">{actions}</div>}
    </article>
  );
}

export function PlayerCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 border-2 border-line bg-surface p-4" aria-hidden="true">
      <div className="flex gap-3">
        <div className="size-13 bg-surface-2" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-5 w-2/3 bg-surface-2" />
          <div className="h-4 w-1/2 bg-surface-2" />
        </div>
      </div>
      <div className="h-4 w-full bg-surface-2" />
      <div className="h-2 w-full bg-surface-2" />
    </div>
  );
}
