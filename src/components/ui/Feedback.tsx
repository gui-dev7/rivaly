import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "@/components/icons/Icon";
import { Button } from "./Button";

/**
 * Estados de tela: carregando (Skeleton/Loader), vazio (EmptyState) e erro
 * (ErrorState). O loading da marca é reto: um bloco que enche em degraus,
 * sem onda e sem bolha, e fica parado com prefers-reduced-motion.
 */

export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cx("relative overflow-hidden bg-surface-2", className)}>
      <div className="absolute inset-y-0 left-0 w-full origin-left animate-fill bg-surface-3/60 motion-reduce:hidden" />
    </div>
  );
}

/** Barra de carregamento da marca (com texto para leitores de tela). */
export function Loader({ label = "Carregando" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-start gap-3">
      <div className="h-3 w-48 border-2 border-primary p-0.5">
        <div className="h-full w-full origin-left animate-fill bg-primary motion-reduce:animate-none" />
      </div>
      <span className="text-xs font-semibold uppercase tracking-widest text-muted">{label}…</span>
    </div>
  );
}

export function EmptyState({ icon = "compass", title, text, action }: { icon?: IconName; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 border-2 border-dashed border-line-strong p-6">
      <Icon name={icon} size={28} className="text-primary" />
      <h3 className="text-lg font-bold text-bone">{title}</h3>
      <p className="max-w-prose text-text-2">{text}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry, title = "Não deu para carregar" }: { message: string; onRetry?: () => void; title?: string }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 border-2 border-danger/50 bg-danger/5 p-6">
      <Icon name="alert" size={28} className="text-danger" />
      <h3 className="text-lg font-bold text-bone">{title}</h3>
      <p className="max-w-prose text-text-2">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}

/** Barra horizontal de 0 a 100 (compatibilidade, XP, progresso). */
export function Meter({
  value,
  label,
  tone = "primary",
  className,
}: {
  value: number;
  label: string;
  tone?: "primary" | "success" | "warning" | "danger" | "muted";
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const fill = { primary: "bg-primary", success: "bg-success", warning: "bg-warning", danger: "bg-danger", muted: "bg-muted" }[tone];
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      className={cx("h-2 w-full bg-surface-3", className)}
    >
      <div className={cx("h-full transition-[width] duration-300 motion-reduce:transition-none", fill)} style={{ width: `${clamped}%` }} />
    </div>
  );
}
