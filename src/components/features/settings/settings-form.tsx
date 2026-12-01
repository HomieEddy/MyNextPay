"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import type { ProfileInput } from "@/lib/schemas/profile";
import { useSubmit } from "@/lib/use-submit";
import { saveSettingsAction } from "@/server/actions/settings/save-settings";
import { PayRows } from "./pay-rows";
import { TrackingRows } from "./tracking-rows";
import { WarningRows } from "./warning-rows";

export function SettingsForm({ initial }: { initial: ProfileInput }) {
  const [values, setValues] = useState(initial);
  const [savedMode, setSavedMode] = useState(initial.mode);
  const { result, pending, submit } = useSubmit(saveSettingsAction, () => {
    setSavedMode(values.mode);
    if (values.mode === "ledger" && savedMode !== "ledger") {
      toast.warning("Ledger on. Check your opening balance.");
    } else {
      toast.success("Settings saved");
    }
  });
  const errors = result.ok ? {} : (result.fieldErrors ?? {});
  const onChange = (change: Partial<ProfileInput>) => {
    setValues((current) => ({ ...current, ...change }));
  };
  const group = { values, errors, onChange };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit(values);
      }}
    >
      <TrackingRows {...group} />
      <PayRows {...group} />
      <WarningRows {...group} />
      <FormMessage message={result.ok ? undefined : result.error} />
      <Button type="submit" disabled={pending}>
        Save changes
      </Button>
    </form>
  );
}
