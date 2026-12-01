"use client";

import { toast } from "sonner";
import { ConfirmRow } from "@/components/ui/confirm-row";
import { RowText } from "@/components/ui/row-text";
import { SettingsList } from "@/components/ui/settings-list";
import type { ActionResult } from "@/lib/action-result";
import { RestoreRow } from "./restore-row";

/** The Data group in Settings: backup, restore, sample data, erase. */
export function DataRows({
  backupHref,
  onRestore,
  onSample,
  onErase,
}: {
  backupHref: string;
  onRestore: (form: FormData) => Promise<ActionResult>;
  onSample: () => Promise<void>;
  onErase: () => Promise<void>;
}) {
  const reloadSample = async () => {
    await onSample();
    toast.success("Sample data reloaded");
  };
  return (
    <SettingsList title="Data">
      <a
        className="row rowbtn"
        href={backupHref}
        download
        onClick={() => toast.success("Backup downloading")}
      >
        <RowText title="Download a backup" hint="Everything, as one file" />
      </a>
      <RestoreRow onRestore={onRestore} />
      <ConfirmRow
        title="Reload sample data"
        hint="Handy for trying things out"
        question="Replace your data with the sample?"
        warning="Your pay schedule, bills and entries are replaced. Download a backup first if you want to keep them."
        confirmLabel="Replace with sample"
        onConfirm={reloadSample}
      />
      <ConfirmRow
        title="Erase everything"
        hint="Start clean"
        question="Erase everything?"
        warning="Every bill, income and entry is deleted and setup starts again. Your password stays. This can't be undone."
        confirmLabel="Erase everything"
        danger
        onConfirm={onErase}
      />
    </SettingsList>
  );
}
