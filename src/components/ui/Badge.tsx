import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type Tone = "neutral" | "primary" | "success" | "warning" | "danger" | "solid";

const TONES: Record<Tone, string> = {
  neutral: "border-line-strong text-text-2",
  primary: "border-primary/40 bg-primary/10 text-primary",
  success: "border-success/40 bg-success/10 text-success",
  warning: "border-warning/40 bg-warning/10 text-warning",
  danger: "border-danger/40 bg-danger/10 text-danger",
  solid: "border-primary bg-primary text-ink",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={cx("inline-flex items-center gap-1 border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide whitespace-nowrap", TONES[tone], className)}>
      {children}
    </span>
  );
}
