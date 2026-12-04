import Link from "next/link";
import type { RankingRow } from "@/types/domain";
import { cx } from "@/lib/cx";

/**
 * A tabela de pontuação da temporada. Cabeçalho fixo, <caption>, scope nos
 * cabeçalhos, a linha da pessoa destacada e rolagem horizontal só dentro
 * da tabela (o layout da página não quebra no celular).
 */
export function RankingTable({
  rows,
  kind,
  caption,
  highlightId,
  compact = false,
}: {
  rows: RankingRow[];
  kind: "players" | "clans";
  caption: string;
  highlightId?: string;
  compact?: boolean;
}) {
  return (
    <div className={cx("overflow-auto border-2 border-line", compact ? "max-h-none" : "max-h-[34rem]")}>
      <table className={cx("w-full border-collapse text-sm", compact ? "min-w-full" : "min-w-[36rem]")}>
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 z-10 bg-surface-2">
          <tr className="text-left text-xs uppercase tracking-wider text-muted">
            <th scope="col" className="w-14 px-3 py-3 text-right">#</th>
            <th scope="col" className="px-3 py-3">{kind === "players" ? "Jogador" : "Clã"}</th>
            <th scope="col" className="px-3 py-3 text-right">Pontos</th>
            <th scope="col" className="px-3 py-3 text-right">{kind === "players" ? "V / D" : "Vitórias"}</th>
            <th scope="col" className="px-3 py-3 text-right">Rating</th>
            {kind === "players" && !compact && <th scope="col" className="px-3 py-3">Tier</th>}
            {kind === "clans" && !compact && <th scope="col" className="px-3 py-3 text-right">Membros</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const mine = row.id === highlightId;
            const href = kind === "players" ? (row.handle ? `/jogadores/${row.handle}` : null) : `/clas/${row.tag?.toLowerCase()}`;
            return (
              <tr key={row.id} aria-current={mine ? "true" : undefined} className={cx("border-b border-line-soft", mine ? "bg-primary/10" : "odd:bg-surface/60")}>
                <td className={cx("px-3 py-2.5 text-right display text-2xl tabular", row.position <= 3 ? "text-primary" : "text-faint")}>{row.position}</td>
                <th scope="row" className="px-3 py-2.5 text-left font-semibold">
                  {href ? (
                    <Link href={href} className="inline-flex min-h-8 items-center hover:text-primary">
                      {kind === "clans" ? `[${row.tag}] ${row.name}` : row.name}
                    </Link>
                  ) : (
                    <span className="text-primary">{row.name} (você)</span>
                  )}
                  {kind === "players" && row.clanTag && <span className="ml-2 text-xs text-muted">[{row.clanTag}]</span>}
                </th>
                <td className="px-3 py-2.5 text-right font-bold tabular">{row.points}</td>
                <td className="px-3 py-2.5 text-right tabular text-text-2">{kind === "players" ? `${row.wins} / ${row.losses ?? 0}` : row.wins}</td>
                <td className="px-3 py-2.5 text-right tabular">{row.rating}</td>
                {kind === "players" && !compact && <td className="px-3 py-2.5 text-text-2">{row.tier?.label}</td>}
                {kind === "clans" && !compact && <td className="px-3 py-2.5 text-right tabular text-text-2">{row.members}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
