import Link from "next/link";
import type { MatchResult } from "@/types/domain";
import { gameTitle, rankLabel, roleLabel } from "@/lib/reference";
import { cx } from "@/lib/cx";
import { Avatar } from "@/components/data/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Meter } from "@/components/ui/Feedback";

const TIER_TONE = { excellent: "solid", great: "primary", good: "neutral", low: "warning" } as const;

/** Resultado do Squad Finder: nota, motivo principal e as ações. */
export function MatchCard({
  match,
  position,
  saved,
  onOpen,
  onToggleSave,
}: {
  match: MatchResult;
  position: number;
  saved: boolean;
  onOpen: () => void;
  onToggleSave?: () => void;
}) {
  const { player, result } = match;
  const tone = result.total >= 75 ? "primary" : result.total >= 60 ? "muted" : "warning";
  return (
    <article className="flex flex-col gap-4 border-2 border-line bg-surface p-4 motion-safe:animate-rise">
      <div className="flex items-start gap-3">
        <span className="display w-8 text-3xl text-faint tabular" aria-label={`Posição ${position}`}>
          {String(position).padStart(2, "0")}
        </span>
        <Avatar name={player.nickname} size={52} />
        {/* Nome e selo ficam na coluna flexível; a nota ocupa só a largura do número.
            Assim, em 360 px, o apelido aparece inteiro em vez de "Ais…". */}
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-tight font-bold break-words">
            <Link href={`/jogadores/${player.handle}`} className="hover:text-primary">
              {player.nickname}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-muted">
            {rankLabel(player.rank)} · {player.roles.map(roleLabel).join(", ")}
          </p>
          <Badge tone={TIER_TONE[result.tier.id]} className="mt-2">
            {result.tier.label}
          </Badge>
        </div>
        <p
          className={cx(
            "display shrink-0 text-4xl leading-none tabular sm:text-5xl",
            result.total >= 75 ? "text-primary" : "text-bone",
          )}
        >
          {result.total}
        </p>
      </div>
      <Meter value={result.total} tone={tone} label={`Compatibilidade com ${player.nickname}: ${result.total} de 100`} />
      <ul className="flex flex-col gap-1 text-sm">
        {result.highlights.slice(0, 2).map((part) => (
          <li key={part.key} className="flex gap-2 text-text-2">
            <span className="font-bold text-success" aria-hidden="true">
              +
            </span>
            {part.reason}
          </li>
        ))}
        {result.deductions.slice(0, 1).map((part) => (
          <li key={part.key} className="flex gap-2 text-muted">
            <span className="font-bold text-warning" aria-hidden="true">
              −
            </span>
            {part.reason}
          </li>
        ))}
      </ul>
      <p className="text-xs text-faint">Joga {player.games.slice(0, 3).map(gameTitle).join(", ")}</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={onOpen} icon="layers">
          Ver a conta
        </Button>
        {onToggleSave && (
          <Button size="sm" variant={saved ? "ghost" : "secondary"} icon={saved ? "check" : "plus"} onClick={onToggleSave} aria-pressed={saved}>
            {saved ? "Parceiro salvo" : "Salvar parceiro"}
          </Button>
        )}
      </div>
    </article>
  );
}
