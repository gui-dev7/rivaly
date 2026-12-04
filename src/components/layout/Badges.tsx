import Link from "next/link";
import type { DataSource } from "@/types/domain";
import { Icon } from "@/components/icons/Icon";

/** Selo discreto e honesto: os outros jogadores não são pessoas reais. */
export function SimulatedBadge() {
  return (
    <Link
      href="/sobre#comunidade"
      className="inline-flex min-h-11 w-fit items-center gap-2 border border-line-strong px-3 text-xs font-semibold uppercase tracking-wider text-text-2 hover:border-primary hover:text-primary"
      title="Jogadores, clãs e ranking são simulados por regras determinísticas. Saiba como."
    >
      <Icon name="info" size={16} />
      Comunidade simulada
    </Link>
  );
}

const SOURCES: Record<DataSource, { label: string; tone: string }> = {
  rawg: { label: "Dados: RAWG", tone: "border-success/50 text-success" },
  local: { label: "Catálogo local", tone: "border-warning/50 text-warning" },
  seed: { label: "Comunidade simulada", tone: "border-line-strong text-text-2" },
};

/** Mostra a origem REAL dos dados que estão na tela (vem do meta.source da API). */
export function DataSourceBadge({ source, note }: { source: DataSource | null | undefined; note?: string }) {
  if (!source) return null;
  const item = SOURCES[source];
  return (
    <span className={`inline-flex items-center gap-2 border px-2.5 py-1 text-xs font-semibold uppercase tracking-wider ${item.tone}`} title={note}>
      <Icon name="layers" size={14} />
      {source === "rawg" ? (
        <a href="https://rawg.io" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          {item.label}
        </a>
      ) : (
        item.label
      )}
    </span>
  );
}
