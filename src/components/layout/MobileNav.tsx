"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { MOBILE_PRIMARY, NAV } from "@/config/site";
import { cx } from "@/lib/cx";
import { Icon } from "@/components/icons/Icon";
import { isActive } from "./Navbar";

/**
 * Celular é a experiência principal: barra inferior fixa com 4 destinos +
 * "Mais", que abre um painel com o restante. O painel é um <dialog> nativo
 * (foco preso, Esc fecha, foco volta ao botão "Mais").
 */
export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const primary = NAV.filter((item) => MOBILE_PRIMARY.includes(item.href));
  const more = NAV.filter((item) => !MOBILE_PRIMARY.includes(item.href));
  const moreActive = more.some((item) => isActive(pathname, item.href));

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) {
      node.close();
      trigger.current?.focus();
    }
  }, [open]);

  // Navegou? Fecha o painel.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const itemClass = (active: boolean) =>
    cx(
      "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[0.6875rem] font-semibold uppercase tracking-wide transition-colors",
      active ? "text-primary" : "text-muted hover:text-bone",
    );

  return (
    <>
      <nav aria-label="Navegação rápida" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-line bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="flex">
          {primary.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href} className="flex flex-1">
                <Link href={item.href} aria-current={active ? "page" : undefined} className={itemClass(active)}>
                  <Icon name={item.icon} size={20} />
                  {item.short ?? item.label}
                </Link>
              </li>
            );
          })}
          <li className="flex flex-1">
            <button
              ref={trigger}
              type="button"
              className={itemClass(moreActive || open)}
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <Icon name="menu" size={20} />
              Mais
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClick={(event) => {
          if (event.target === dialog.current) setOpen(false);
        }}
        className="mt-auto mb-0 w-full max-w-none border-t-2 border-primary bg-surface p-0 text-bone backdrop:bg-ink/80 lg:hidden"
      >
        <div className="flex items-center justify-between border-b-2 border-line px-4 py-3">
          <h2 id={titleId} className="display text-3xl">
            Mais
          </h2>
          <button type="button" onClick={() => setOpen(false)} className="inline-flex size-11 items-center justify-center text-muted hover:text-primary" aria-label="Fechar menu">
            <Icon name="close" size={22} />
          </button>
        </div>
        <ul className="pb-[calc(env(safe-area-inset-bottom)+1rem)]">
          {more.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cx("flex min-h-14 items-center gap-3 border-b border-line-soft px-4", active ? "text-primary" : "text-bone hover:text-primary")}
                >
                  <Icon name={item.icon} size={20} />
                  <span className="flex flex-col">
                    <span className="font-semibold">{item.label}</span>
                    <span className="text-sm text-muted">{item.description}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </dialog>
    </>
  );
}
