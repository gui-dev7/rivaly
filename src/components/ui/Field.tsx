import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cx } from "@/lib/cx";

/**
 * Campos de formulário acessíveis: rótulo sempre visível (placeholder não
 * substitui rótulo), dica e erro ligados por aria-describedby e
 * aria-invalid quando há erro.
 */

const CONTROL =
  "min-h-11 w-full border-2 border-line bg-inset px-3 text-base text-bone placeholder:text-faint transition-colors focus:border-primary focus:outline-none aria-[invalid=true]:border-danger";

type FieldShellProps = { id: string; label: string; hint?: string; error?: string; className?: string; children: ReactNode };

export function FieldShell({ id, label, hint, error, className, children }: FieldShellProps) {
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-text-2">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, hint?: string, error?: string) => (error ? `${id}-error` : hint ? `${id}-hint` : undefined);

export function TextField({ id, label, hint, error, className, ...rest }: { id: string; label: string; hint?: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} className={className}>
      <input id={id} className={CONTROL} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} {...rest} />
    </FieldShell>
  );
}

export function TextArea({ id, label, hint, error, className, ...rest }: { id: string; label: string; hint?: string; error?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} className={className}>
      <textarea id={id} className={cx(CONTROL, "min-h-24 py-2")} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} {...rest} />
    </FieldShell>
  );
}

export function SelectField({
  id,
  label,
  hint,
  error,
  className,
  options,
  ...rest
}: { id: string; label: string; hint?: string; error?: string; options: { value: string; label: string }[] } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} className={className}>
      <select id={id} className={cx(CONTROL, "cursor-pointer")} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} {...rest}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

/** Grupo de opções múltiplas (checkbox) como "chips" grandes, com legenda. */
export function ChipGroup({
  id,
  legend,
  hint,
  error,
  options,
  value,
  onChange,
  max,
}: {
  id: string;
  legend: string;
  hint?: string;
  error?: string;
  options: { value: string; label: string }[];
  value: string[];
  onChange: (next: string[]) => void;
  max?: number;
}) {
  const toggle = (option: string) => {
    if (value.includes(option)) onChange(value.filter((item) => item !== option));
    else if (!max || value.length < max) onChange([...value, option]);
  };
  return (
    <fieldset id={id} className="flex flex-col gap-2" aria-describedby={describedBy(id, hint, error)} aria-invalid={error ? true : undefined}>
      <legend className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-text-2">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = value.includes(option.value);
          return (
            <label
              key={option.value}
              className={cx(
                "inline-flex min-h-11 cursor-pointer items-center border-2 px-3 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary",
                checked ? "border-primary bg-primary/10 text-primary" : "border-line text-text-2 hover:border-line-strong",
              )}
            >
              <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggle(option.value)} />
              {option.label}
            </label>
          );
        })}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
