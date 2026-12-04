import type { DuelOutcome, DuelPreview } from "@/lib/domain/elo";
import { cx } from "@/lib/cx";
import { Meter } from "@/components/ui/Feedback";

/** Antes do duelo: chance de vitória (Elo) e o que se ganha ou perde. Depois: a conta do resultado. */
export function WinChancePanel({ preview, opponentName, outcome }: { preview: DuelPreview; opponentName: string; outcome?: DuelOutcome | null }) {
  const percent = Math.round(preview.chance * 1000) / 10;
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-2 text-center">
        <Stat label="Sua chance" value={`${percent.toLocaleString("pt-BR")}%`} tone="primary" />
        <Stat label="Se vencer" value={`+${preview.winDelta}`} tone="success" />
        <Stat label="Se perder" value={`${preview.lossDelta}`} tone="danger" />
      </div>
      <Meter value={percent} label={`Chance de vitória contra ${opponentName}: ${percent}%`} />
      <p className="text-sm text-text-2">
        Seu rating <b className="tabular">{preview.myRating}</b> contra <b className="tabular">{preview.opponentRating}</b> de {opponentName}. Bônus de equilíbrio:{" "}
        <b className="text-primary">+{preview.balanceBonus} XP</b>.
      </p>

      {outcome && (
        <div
          role="status"
          className={cx("border-2 p-4", outcome.won ? "border-success bg-success/10" : "border-danger bg-danger/10")}
        >
          <p className="display text-4xl">{outcome.won ? "Vitória" : "Derrota"}</p>
          <p className="mt-1 text-lg tabular">
            Placar {outcome.score} · rating {outcome.before} → <b>{outcome.after}</b> ({outcome.delta >= 0 ? "+" : ""}
            {outcome.delta})
          </p>
        </div>
      )}

      <details className="border-2 border-line p-3 open:border-line-strong">
        <summary className="min-h-11 cursor-pointer content-center font-semibold text-bone">Ver a conta</summary>
        <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-sm text-text-2">
          {[...preview.reasons, ...(outcome?.reasons ?? [])].map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ol>
      </details>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: "primary" | "success" | "danger" }) {
  const color = { primary: "text-primary", success: "text-success", danger: "text-danger" }[tone];
  return (
    <div className="border-2 border-line bg-inset p-3">
      <p className={cx("display text-4xl tabular", color)}>{value}</p>
      <p className="text-[0.6875rem] uppercase tracking-wider text-muted">{label}</p>
    </div>
  );
}
