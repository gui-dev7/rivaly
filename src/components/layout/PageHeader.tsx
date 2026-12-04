import type { ReactNode } from "react";

/** Cabeçalho consistente das páginas internas: sobretítulo, título grande, texto e ações. */
export function PageHeader({ eyebrow, title, lede, actions }: { eyebrow?: string; title: string; lede?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4 border-b-2 border-line pb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>}
        <h1 className="display text-6xl text-bone md:text-7xl">{title}</h1>
        {lede && <div className="mt-4 text-lg leading-relaxed text-text-2">{lede}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
