"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** La capa modal nativa aísla el teclado y devuelve el foco al cerrar. */
export function PortfolioDialog({
  labelledBy,
  onDismiss,
  children,
  drawer = false,
  dialogRef,
}: {
  labelledBy: string;
  onDismiss: () => void;
  children: ReactNode;
  drawer?: boolean;
  dialogRef?: React.RefObject<HTMLDialogElement | null>;
}) {
  const localRef = useRef<HTMLDialogElement>(null);
  const ref = dialogRef ?? localRef;

  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector("button")?.focus({ preventScroll: true });
    return () => dialog.close();
  }, [ref]);

  return (
    <dialog
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onCancel={onDismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
      onKeyDown={(event) => event.stopPropagation()}
      className={`m-auto max-h-none max-w-none overflow-visible bg-transparent text-fg backdrop:bg-black/65 backdrop:backdrop-blur-sm ${
        drawer ? "w-[min(48rem,100%-1.5rem)]" : "w-[min(42rem,100%-2rem)]"
      }`}
    >
      <div className="tour-popover relative max-h-[90svh] overflow-y-auto overscroll-contain rounded-3xl p-5 wrap-anywhere sm:p-8">
        {children}
      </div>
    </dialog>
  );
}
