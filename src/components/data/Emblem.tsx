import { useId } from "react";
import { EMBLEM_PALETTES, EMBLEM_PATTERNS, EMBLEM_SHAPES, cleanTag, emblemFontSize, resolveEmblem } from "@/lib/domain/emblem";
import { cx } from "@/lib/cx";
import type { Emblem as EmblemData } from "@/types/domain";

/** Emblema do clã em SVG: escudo + padrão recortado + borda + tag. */
export function Emblem({ tag, emblem, size = 56, title, className }: { tag: string; emblem?: Partial<EmblemData> | null; size?: number; title?: string; className?: string }) {
  const clipId = useId();
  const clean = cleanTag(tag);
  const { shape, pattern, palette } = resolveEmblem(clean, emblem ?? null);
  const path = EMBLEM_SHAPES[shape].path;
  const colors = EMBLEM_PALETTES[palette];
  const fontSize = emblemFontSize(clean);
  const a11y = title ? { role: "img" as const, "aria-label": title } : { "aria-hidden": true as const };

  return (
    <svg {...a11y} viewBox="0 0 64 64" width={size} height={size} className={cx("shrink-0", className)}>
      <defs>
        <clipPath id={clipId}>
          <path d={path} />
        </clipPath>
      </defs>
      <path d={path} className={colors.base} />
      <g clipPath={`url(#${clipId})`}>
        {EMBLEM_PATTERNS[pattern].parts.map((part, index) =>
          part.kind === "rect" ? (
            <rect key={index} x={part.x} y={part.y} width={part.w} height={part.h} className={part.soft ? colors.soft : colors.accent} />
          ) : (
            <path key={index} d={part.d} className={part.soft ? colors.soft : colors.accent} />
          ),
        )}
      </g>
      <path d={path} fill="none" strokeWidth={2.5} className={colors.edge} />
      <text x="32" y={32 + fontSize * 0.36} textAnchor="middle" fontSize={fontSize} className={cx("font-display stroke-ink", colors.text)} paintOrder="stroke" strokeWidth={3}>
        {clean}
      </text>
    </svg>
  );
}
