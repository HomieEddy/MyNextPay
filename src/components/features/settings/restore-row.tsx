"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RowText } from "@/components/ui/row-text";
import type { ActionResult } from "@/lib/action-result";
import { useConfirm } from "@/lib/use-confirm";

/** A list row that picks a backup file, asks, then restores it. */
export function RestoreRow({
  onRestore,
}: {
  onRestore: (form: FormData) => Promise<ActionResult>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const restore = async () => {
    if (!file) return;
    const form = new FormData();
    form.set("file", file);
    const result = await onRestore(form);
    if (result.ok) toast.success("Backup restored");
    else toast.error(result.error);
  };
  const dialog = useConfirm(restore);
  return (
    <>
      <label className="row rowbtn" aria-busy={dialog.pending}>
        <RowText title="Restore from a backup" hint="Replaces what's here" />
        <input
          type="file"
          accept="application/json,.json"
          className="sr-only"
          disabled={dialog.pending}
          onChange={(event) => {
            const picked = event.target.files?.[0];
            event.target.value = "";
            if (!picked) return;
            setFile(picked);
            dialog.ask();
          }}
        />
      </label>
      <ConfirmDialog
        open={dialog.open}
        title="Restore this backup?"
        message={`Everything here is replaced with ${file?.name ?? "the backup"}. This can't be undone.`}
        confirmLabel="Restore"
        pending={dialog.pending}
        onConfirm={dialog.confirm}
        onCancel={dialog.cancel}
      />
    </>
  );
}
