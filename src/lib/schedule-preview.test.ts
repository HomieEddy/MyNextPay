import { describe, expect, it } from "vitest";
import { blankRecurringInput } from "./recurring-input";
import { previewDates } from "./schedule-preview";

const blank = blankRecurringInput("bill", "2026-12-01");

describe("previewDates", () => {
  it("lists the first dates of an every-2-Mondays bill", () => {
    const values = {
      ...blank,
      scheduleKind: "weekly",
      weekday: 1,
      everyWeeks: 2,
    } as const;
    expect(previewDates(values)).toEqual([
      "2026-12-07",
      "2026-12-21",
      "2027-01-04",
    ]);
  });

  it("lists the first dates of a quarterly bill", () => {
    const values = {
      ...blank,
      scheduleKind: "monthly",
      dayOfMonth: 15,
      everyMonths: 3,
    } as const;
    expect(previewDates(values)).toEqual([
      "2026-12-15",
      "2027-03-15",
      "2027-06-15",
    ]);
  });

  it("shows nothing while the form is incomplete", () => {
    expect(previewDates({ ...blank, startDate: "" })).toEqual([]);
    expect(
      previewDates({ ...blank, scheduleKind: "interval", everyDays: 0 }),
    ).toEqual([]);
  });
});
