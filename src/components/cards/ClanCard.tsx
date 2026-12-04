import Link from "next/link";
import type { ClanSummary } from "@/types/domain";
import { catalog, gameTitle, playstyleLabel, rankLabel } from "@/lib/reference";
import { Emblem } from "@/components/data/Emblem";
import { Badge } from "@/components/ui/Badge";
import { Meter } from "@/components/ui/Feedback";

const POLICY_TONE = { open: "success", application: "primary", invite: "neutral" } as const;

/** Card de clã: emblema, foco, política, vagas, requisitos e compatibilidade com você. */
export function ClanCard({ clan, isMine = false }: { clan: ClanSummary; isMine?: boolean }) {
  const policy = catalog.clanPolicies[clan.policy];
  return (
    <article className={`flex h-full flex-col gap-4 border-2 bg-surface p-4 motion-safe:animate-rise ${isMine ? "border-primary" : "border-line"}`}>
      <div className="flex items-start gap-4">
        <Emblem tag={clan.tag} emblem={clan.emblem} size={64} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-tight font-bold">
            <Link href={`/clas/${clan.tag.toLowerCase()}`} className="hover:text-primary">
              {clan.name}
            </Link>
          </h3>
          <p className="text-sm font-semibold text-primary">[{clan.tag}] · Nível {clan.level}</p>
          <p className="mt-1 text-sm text-muted">{clan.focusGames.map(gameTitle).join(" · ")}</p>
        </div>
      </div>
      <p className="text-sm text-text-2 italic">“{clan.motto}”</p>
      <div className="flex flex-wrap gap-1.5">
        <Badge tone={POLICY_TONE[clan.policy]}>{policy?.label ?? clan.policy}</Badge>
        <Badge>{playstyleLabel(clan.playstyle)}</Badge>
        <Badge>
          {clan.members}/{clan.capacity} membros
        </Badge>
        {isMine && <Badge tone="solid">Seu clã</Badge>}
      </div>
      <p className="text-xs text-muted">
        Requisitos: rank {rankLabel(clan.minRank)} ou mais e reputação {clan.minReputation}+.
      </p>
      {clan.compatibility !== undefined && (
        <div className="mt-auto flex flex-col gap-1.5">
          <p className="flex justify-between text-sm">
            <span className="text-muted">Compatibilidade com você</span>
            <span className="font-bold text-primary tabular">{clan.compatibility}%</span>
          </p>
          <Meter value={clan.compatibility} label={`Compatibilidade com ${clan.name}: ${clan.compatibility}%`} />
        </div>
      )}
    </article>
  );
}
