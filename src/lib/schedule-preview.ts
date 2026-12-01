import { addDays, type IsoDate } from "@/domain/dates";
import { occurrencesBetween, type Schedule } from "@/domain/schedules";
import type { RecurringInput } from "./schemas/recurring";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The schedule the form currently describes. */
export function scheduleFromInput(values: RecurringInput): Schedule {
  const { startDate } = values;
  if (values.scheduleKind === "weekly") {
    const { weekday, everyWeeks } = values;
    return { kind: "weekly", weekday, everyWeeks, startDate };
  }
  if (values.scheduleKind === "monthly") {
    const { dayOfMonth, everyMonths } = values;
    return { kind: "monthly", dayOfMonth, everyMonths, startDate };
  }
  return { kind: "interval", everyDays: values.everyDays, startDate };
}

/** The first few dates the form's schedule falls on, so the person can check it. */
export function previewDates(values: RecurringInput, count = 3): IsoDate[] {
  if (!ISO_DATE.test(values.startDate)) return [];
  const schedule = scheduleFromInput(values);
  const until = addDays(values.startDate, 366 * 6);
  return occurrencesBetween(schedule, values.startDate, until).slice(0, count);
}
