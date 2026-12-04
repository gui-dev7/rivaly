import { avatarCells, initialsOf } from "@/lib/domain/avatar";
import { cx } from "@/lib/cx";

/**
 * Avatar gerado no próprio site: grade 4×4 espelhada (do hash do apelido)
 * atrás das iniciais. Sem serviço externo; mesmo apelido, mesmo avatar.
 */
export function Avatar({ name, size = 48, highlight = false, className }: { name: string; size?: number; highlight?: boolean; className?: string }) {
  const cells = avatarCells(name);
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      role="img"
      aria-label={`Avatar de ${name}`}
      className={cx("shrink-0 border-2", highlight ? "border-primary" : "border-line-strong", className)}
    >
      <rect width="40" height="40" className="fill-surface-2" />
      {cells.map((on, index) =>
        on ? <rect key={index} x={(index % 4) * 10} y={Math.floor(index / 4) * 10} width="10" height="10" className={highlight ? "fill-primary/25" : "fill-surface-3"} /> : null,
      )}
      <text x="20" y="25.5" textAnchor="middle" className={cx("font-sans text-[13px] font-bold", highlight ? "fill-primary" : "fill-bone")}>
        {initialsOf(name)}
      </text>
    </svg>
  );
}
