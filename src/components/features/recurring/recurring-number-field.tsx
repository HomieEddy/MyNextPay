import { TextField } from "@/components/ui/text-field";

type Props = {
  label: string;
  name: string;
  max: number;
  value: number;
  error?: string;
  onChange: (value: number) => void;
};

/** A whole-number field from 1 to `max`, such as a day of the month or "every how many weeks". */
export function RecurringNumberField({
  label,
  name,
  max,
  value,
  error,
  onChange,
}: Props) {
  return (
    <TextField
      label={label}
      name={name}
      type="number"
      inputMode="numeric"
      min={1}
      max={max}
      value={Number.isFinite(value) && value > 0 ? value : ""}
      onChange={(event) => onChange(Number(event.target.value))}
      error={error}
    />
  );
}
