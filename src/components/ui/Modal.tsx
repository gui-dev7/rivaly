"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";

/**
 * Modal acessível com o <dialog> nativo + showModal():
 *   - o resto da página fica inerte e o foco fica preso no modal;
 *   - Esc fecha (evento "cancel"); clicar fora também;
 *   - ao fechar, o foco volta para quem abriu.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      opener.current?.focus();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-2xl border-2 border-line-strong bg-surface p-0 text-bone backdrop:bg-ink/80 open:animate-rise"
    >
      <div className="flex items-start justify-between gap-4 border-b-2 border-line px-5 py-4">
        <div>
          <h2 id={titleId} className="display text-3xl text-bone">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="mt-1 text-sm text-muted">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex size-11 shrink-0 items-center justify-center text-muted hover:text-primary"
          aria-label="Fechar"
        >
          <Icon name="close" size={22} />
        </button>
      </div>
      <div className="max-h-[60dvh] overflow-y-auto px-5 py-4">{children}</div>
      {footer && <div className="flex flex-wrap justify-end gap-2 border-t-2 border-line px-5 py-4">{footer}</div>}
    </dialog>
  );
}
