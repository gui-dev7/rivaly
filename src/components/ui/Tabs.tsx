"use client";

import { useId, useRef, type KeyboardEvent } from "react";
import { cx } from "@/lib/cx";

/**
 * Abas no padrão WAI-ARIA: setas esquerda/direita, Home e End trocam a
 * aba; só a aba ativa entra no Tab (roving tabindex). O painel é de quem
 * usa o componente: <div {...panelProps(id)}>.
 */
export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (next === null) return;
    event.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className="flex border-b-2 border-line">
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            id={`${base}-tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={`${base}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cx(
              "-mb-0.5 min-h-11 border-b-2 px-4 text-sm font-semibold uppercase tracking-wider transition-colors",
              selected ? "border-primary text-primary" : "border-transparent text-muted hover:text-bone",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

/** Props do painel ligado a uma aba (mesmo id base não é exposto; use aria-label). */
export function tabPanelProps(label: string) {
  return { role: "tabpanel" as const, "aria-label": label, tabIndex: 0 };
}
