import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

/** Open/pending state for a ConfirmDialog. `run` happens only after the user confirms. */
export function useConfirm(run: () => Promise<void>) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const confirm = () =>
    startTransition(async () => {
      try {
        await run();
      } catch (error) {
        unstable_rethrow(error);
        toast.error("Couldn't reach NextPay. Try again.");
      }
      setOpen(false);
    });

  return {
    open,
    pending,
    ask: () => setOpen(true),
    cancel: () => setOpen(false),
    confirm,
  };
}
