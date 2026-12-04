import { levelProgress } from "@/lib/domain/xp";

/** Nível em destaque e a barra até o próximo (XP para sair do nível L = 500L + 500). */
export function XpBar({ xp }: { xp: number }) {
  const progress = levelProgress(xp);
  // 20 blocos retos em vez de uma barra lisa: a cara de HUD da marca.
  const filled = Math.floor(progress.percent / 5);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end gap-4">
        <p className="display text-8xl leading-none text-primary tabular">{progress.level}</p>
        <div className="pb-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">Nível</p>
          <p className="text-sm text-text-2 tabular">{xp.toLocaleString("pt-BR")} XP no total</p>
        </div>
      </div>
      <div
        role="meter"
        aria-label={`Progresso para o nível ${progress.level + 1}`}
        aria-valuemin={0}
        aria-valuemax={progress.step}
        aria-valuenow={progress.into}
        aria-valuetext={`${progress.into} de ${progress.step} XP`}
        className="grid grid-cols-20 gap-0.5"
      >
        {Array.from({ length: 20 }, (_, index) => (
          <span key={index} className={index < filled ? "h-3 bg-primary" : "h-3 bg-surface-3"} />
        ))}
      </div>
      <p className="text-sm text-muted tabular">
        {progress.into.toLocaleString("pt-BR")} / {progress.step.toLocaleString("pt-BR")} XP · faltam {progress.remaining.toLocaleString("pt-BR")} para o nível {progress.level + 1}
      </p>
    </div>
  );
}
