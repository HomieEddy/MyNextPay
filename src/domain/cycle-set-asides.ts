import {
  type Cycle,
  cycleFor,
  type PayFrequency,
  paydaysBetween,
} from "./cycles";
import { addDays, type IsoDate } from "./dates";
import { type Cents, sumCents } from "./money";
import type { ScheduledItem } from "./occurrences";
import { occurrencesBetween } from "./schedules";
import { LOOKAHEAD_DAYS, planBillFund } from "./set-asides";

export type SetAside = {
  itemId: number;
  name: string;
  category: string;
  /** Put aside from this cycle's paycheck. */
  amount: Cents;
  /** In this bill's fund after this cycle's bills are paid. */
  carried: Cents;
  /** The next due date on or after the cycle starts, within a year. */
  nextDue: IsoDate | null;
};

export type SetAsideInput = {
  anchor: IsoDate;
  frequency: PayFrequency;
  cycle: Cycle;
  bills: ScheduledItem[];
  /** The day each bill (by id) started being saved for. Missing means this cycle. */
  fundStarts: ReadonlyMap<number, IsoDate>;
};

function nextDue(bill: ScheduledItem, cycle: Cycle): IsoDate | null {
  const end = addDays(cycle.start, LOOKAHEAD_DAYS);
  return occurrencesBetween(bill.schedule, cycle.start, end)[0] ?? null;
}

/** Before its fund started, a bill is simply paid from the cycle it falls in. */
function payAsYouGo(bill: ScheduledItem, cycle: Cycle): Cents {
  const dates = occurrencesBetween(bill.schedule, cycle.start, cycle.end);
  return dates.length * bill.amount;
}

function billSetAside(bill: ScheduledItem, input: SetAsideInput): SetAside {
  const { anchor, frequency, cycle } = input;
  const startDay = input.fundStarts.get(bill.id) ?? cycle.start;
  const fundStart = cycleFor(anchor, frequency, startDay).start;
  const row = {
    itemId: bill.id,
    name: bill.name,
    category: bill.category,
    nextDue: nextDue(bill, cycle),
  };
  if (cycle.start < fundStart) {
    return { ...row, amount: payAsYouGo(bill, cycle), carried: 0 };
  }
  const until = addDays(cycle.nextPayday, LOOKAHEAD_DAYS + 40);
  const paydays = paydaysBetween(anchor, frequency, fundStart, until);
  const cycles = paydays.indexOf(cycle.start) + 1;
  const fund = planBillFund(bill, paydays, cycles);
  return {
    ...row,
    amount: fund.setAside[cycles - 1] ?? 0,
    carried: fund.carried[cycles - 1] ?? 0,
  };
}

/** What each bill needs from this cycle's paycheck so it's covered when due. */
export function cycleSetAsides(input: SetAsideInput): SetAside[] {
  return input.bills.map((bill) => billSetAside(bill, input));
}

export function totalSetAside(rows: SetAside[]): Cents {
  return sumCents(rows.map((row) => row.amount));
}

export function totalCarried(rows: SetAside[]): Cents {
  return sumCents(rows.map((row) => row.carried));
}
