"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useConfirm } from "@/lib/use-confirm";
import { removeRecurringItem } from "@/server/actions/recurring/remove-recurring-item";

export function RemoveButton({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  const dialog = useConfirm(async () => {
    await removeRecurringItem(id);
    router.push("/recurring");
    toast.success(`Deleted ${name}`);
  });

  return (
    <>
      <Button
        variant="ghost"
        disabled={dialog.pending}
        className="text-red-ink"
        onClick={dialog.ask}
      >
        Delete
      </Button>
      <ConfirmDialog
        open={dialog.open}
        title={`Delete ${name}?`}
        message="It leaves every cycle, along with its paid history and the money set aside for it."
        confirmLabel="Delete"
        pending={dialog.pending}
        onConfirm={dialog.confirm}
        onCancel={dialog.cancel}
      />
    </>
  );
}
