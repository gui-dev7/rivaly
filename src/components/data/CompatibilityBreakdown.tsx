import type { CompatibilityResult } from "@/types/domain";
import { cx } from "@/lib/cx";

/**
 * A conta da compatibilidade, fator por fator:
 *   pontos = peso × nota / 100      total = Σ pontos (arredondado)
 */
export function CompatibilityBreakdown({ result, caption }: { result: CompatibilityResult; caption: string }) {
  const sum = result.breakdown.reduce((total, part) => total + (part.score / 100) * part.weight, 0);
  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] border-collapse text-sm">
          <caption className="mb-2 text-left text-sm text-muted">{caption}</caption>
          <thead>
            <tr className="border-b-2 border-line text-left text-xs uppercase tracking-wider text-muted">
              <th scope="col" className="py-2 pr-3">Fator</th>
              <th scope="col" className="py-2 pr-3 text-right">Peso</th>
              <th scope="col" className="py-2 pr-3 text-right">Nota</th>
              <th scope="col" className="py-2 pr-3 text-right">Pontos</th>
              <th scope="col" className="py-2">Por quê</th>
            </tr>
          </thead>
          <tbody>
            {result.breakdown.map((part) => (
              <tr key={part.key} className="border-b border-line-soft align-top">
                <th scope="row" className="py-2.5 pr-3 text-left font-semibold">
                  {part.label}
                </th>
                <td className="py-2.5 pr-3 text-right tabular text-muted">{part.weight}</td>
                <td className="py-2.5 pr-3 text-right tabular">{part.score}</td>
                <td className={cx("py-2.5 pr-3 text-right font-bold tabular", part.positive ? "text-success" : "text-bone")}>
                  {part.earned.toLocaleString("pt-BR")}
                </td>
                <td className="py-2.5 text-text-2">{part.reason}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-line-strong">
              <th scope="row" className="py-3 pr-3 text-left">
                Total
              </th>
              <td className="py-3 pr-3 text-right tabular text-muted">100</td>
              <td />
              <td className="py-3 pr-3 text-right display text-3xl text-primary tabular">{result.total}</td>
              <td className="py-3 text-sm text-muted">
                Σ peso × nota ÷ 100 = {sum.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} → {result.total} ({result.tier.label})
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
