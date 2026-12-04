import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "@/components/icons/Icon";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "sm";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 border-2 font-semibold uppercase tracking-wider transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

const VARIANTS: Record<Variant, string> = {
  primary: "border-primary bg-primary text-ink hover:border-primary-strong hover:bg-primary-strong",
  secondary: "border-line-strong bg-transparent text-bone hover:border-primary hover:text-primary",
  ghost: "border-transparent bg-transparent text-text-2 hover:text-primary",
  danger: "border-danger bg-transparent text-danger hover:bg-danger hover:text-ink",
};

const SIZES: Record<Size, string> = {
  md: "px-5 text-sm",
  sm: "px-3 text-xs",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cx(BASE, VARIANTS[variant], SIZES[size], className);
}

type CommonProps = { variant?: Variant; size?: Size; icon?: IconName; iconRight?: IconName; children: ReactNode };

export function Button({
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  type = "button",
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} size={18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={18} />}
    </button>
  );
}

/** Mesmo visual do botão, para navegação (next/link). */
export function ButtonLink({
  variant,
  size,
  icon,
  iconRight,
  className,
  children,
  ...rest
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...rest}>
      {icon && <Icon name={icon} size={18} />}
      {children}
      {iconRight && <Icon name={iconRight} size={18} />}
    </Link>
  );
}
