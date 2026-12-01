import { Segmented } from "@/components/ui/segmented";
import { TextField } from "@/components/ui/text-field";
import type { RecurringInput } from "@/lib/schemas/recurring";
import { RecurringNumberField } from "./recurring-number-field";

const WEEKDAYS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
];

type Props = {
  values: RecurringInput;
  errors: Record<string, string>;
  preview: string[];
  onChange: (patch: Partial<RecurringInput>) => void;
};

export function RecurringScheduleFields({
  values,
  errors,
  preview,
  onChange,
}: Props) {
  return (
    <>
      <Segmented
        label="Repeats"
        value={values.scheduleKind}
        onChange={(scheduleKind) => onChange({ scheduleKind })}
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "weekly", label: "Weekly" },
          { value: "interval", label: "Every N days" },
        ]}
      />
      {values.scheduleKind === "weekly" && (
        <>
          <Segmented
            label="Day of the week"
            value={String(values.weekday)}
            onChange={(day) => onChange({ weekday: Number(day) })}
            options={WEEKDAYS.map((day) => ({
              value: String(day.value),
              label: day.label,
            }))}
          />
          <RecurringNumberField
            label="Every how many weeks (2 for every other week)"
            name="everyWeeks"
            max={52}
            value={values.everyWeeks}
            error={errors.everyWeeks}
            onChange={(everyWeeks) => onChange({ everyWeeks })}
          />
        </>
      )}
      {values.scheduleKind === "monthly" && (
        <>
          <RecurringNumberField
            label="Day of the month (1 to 31)"
            name="dayOfMonth"
            max={31}
            value={values.dayOfMonth}
            error={errors.dayOfMonth}
            onChange={(dayOfMonth) => onChange({ dayOfMonth })}
          />
          <RecurringNumberField
            label="Every how many months (3 for quarterly, 12 for yearly)"
            name="everyMonths"
            max={24}
            value={values.everyMonths}
            error={errors.everyMonths}
            onChange={(everyMonths) => onChange({ everyMonths })}
          />
        </>
      )}
      {values.scheduleKind === "interval" && (
        <RecurringNumberField
          label="Every how many days"
          name="everyDays"
          max={366}
          value={values.everyDays}
          error={errors.everyDays}
          onChange={(everyDays) => onChange({ everyDays })}
        />
      )}
      <TextField
        label="First date"
        name="startDate"
        type="date"
        value={values.startDate}
        onChange={(event) => onChange({ startDate: event.target.value })}
        error={errors.startDate}
      />
      {preview.length > 0 && (
        <p className="hint" aria-live="polite">
          Next dates: {preview.join(" · ")}
        </p>
      )}
    </>
  );
}
