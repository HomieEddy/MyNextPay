"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "./button";

/**
 * Asks before a step that deletes or replaces data. A native modal dialog,
 * so focus stays inside, the page behind is inert, and Escape cancels.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  pending,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const cancel = () => {
    if (!pending) onCancel();
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the click only catches taps on the backdrop; Escape is the keyboard way out
    <dialog
      ref={ref}
      className="np-confirm"
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-m`}
      onCancel={(event) => {
        event.preventDefault();
        cancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) cancel();
      }}
    >
      <div className="np-confirm-in">
        <h2 id={`${id}-t`}>{title}</h2>
        <p id={`${id}-m`}>{message}</p>
        <div className="np-confirm-acts">
          <Button variant="ghost" disabled={pending} onClick={cancel} autoFocus>
            Cancel
          </Button>
          <Button
            className="np-confirm-go"
            disabled={pending}
            aria-busy={pending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
