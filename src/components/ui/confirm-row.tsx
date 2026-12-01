"use client";

import { useConfirm } from "@/lib/use-confirm";
import { ConfirmDialog } from "./confirm-dialog";
import { RowText } from "./row-text";

/** A list row for a step that replaces data. Tapping it asks first in a dialog. */
export function ConfirmRow({
  title,
  hint,
  question,
  warning,
  confirmLabel,
  danger = false,
  onConfirm,
}: {
  title: string;
  hint: string;
  question: string;
  warning: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => Promise<void>;
}) {
  const dialog = useConfirm(onConfirm);
  return (
    <>
      <button type="button" className="row rowbtn" onClick={dialog.ask}>
        <RowText title={title} hint={hint} danger={danger} />
      </button>
      <ConfirmDialog
        open={dialog.open}
        title={question}
        message={warning}
        confirmLabel={confirmLabel}
        pending={dialog.pending}
        onConfirm={dialog.confirm}
        onCancel={dialog.cancel}
      />
    </>
  );
}
