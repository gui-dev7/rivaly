"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/config/site";
import { cx } from "@/lib/cx";
import { RivalyMark } from "@/components/icons/Icon";

/** Ativo em /jogos também quando a página é /jogos/elden-ring. */
export const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

/** Barra superior: marca sempre; links completos a partir de 1024 px. */
export function Navbar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-ink">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-bone hover:text-primary" aria-label="RIVALY, ir para o Início">
          <RivalyMark size={26} className="text-primary" />
          <span className="display text-3xl leading-none">RIVALY</span>
        </Link>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cx(
                      "inline-flex min-h-11 items-center border-b-2 px-3 text-sm font-semibold uppercase tracking-wider transition-colors",
                      active ? "border-primary text-primary" : "border-transparent text-text-2 hover:text-bone",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
