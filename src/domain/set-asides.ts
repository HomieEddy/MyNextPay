import { addDays, type IsoDate } from "./dates";
import { type Cents, sumCents } from "./money";
import { occurrencesBetween, type Schedule } from "./schedules";

/** How far ahead each set-aside looks, so a yearly bill is spread over the whole year. */
export const LOOKAHEAD_DAYS = 366;

type Due = { date: IsoDate; amount: Cents };

export type BillFund = {
  /** Taken from the paycheck that starts each cycle. */
  setAside: Cents[];
  /** Left in the fund at the end of each cycle, after that cycle's bills are paid. */
  carried: Cents[];
};

/** Index of the last payday on or before `day`, or -1. Paydays are sorted. */
function lastPaydayIndex(paydays: IsoDate[], day: IsoDate): number {
  let low = 0;
  let high = paydays.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (paydays[middle] <= day) low = middle + 1;
    else high = middle - 1;
  }
  return high;
}

/**
 * The smallest even amount per paycheck, starting with paycheck `k`, that has
 * every upcoming due date covered when it arrives.
 */
function evenShare(
  upcoming: Due[],
  paydays: IsoDate[],
  k: number,
  fund: Cents,
): Cents {
  let owed = -fund;
  let share = 0;
  for (const due of upcoming) {
    owed += due.amount;
    const paychecks = lastPaydayIndex(paydays, due.date) - k + 1;
    share = Math.max(share, Math.ceil(owed / paychecks));
  }
  return share;
}

function totalDue(dues: Due[], from: IsoDate, to: IsoDate): Cents {
  return sumCents(
    dues.filter((d) => d.date >= from && d.date <= to).map((d) => d.amount),
  );
}

/**
 * Sinking fund for one bill. Each cycle puts aside just enough that every due
 * date in the next year is fully covered by the paychecks before it, so a big
 * bill is spread over many paydays instead of landing on one.
 * `paydays[k]` starts cycle k; they must reach `LOOKAHEAD_DAYS` past the last cycle.
 */
export function planBillFund(
  bill: { amount: Cents; schedule: Schedule },
  paydays: IsoDate[],
  cycles: number,
): BillFund {
  const lastStart = paydays[cycles - 1] ?? paydays[0];
  const dues = occurrencesBetween(
    bill.schedule,
    paydays[0],
    addDays(lastStart, LOOKAHEAD_DAYS),
  ).map((date) => ({ date, amount: bill.amount }));
  const fund: BillFund = { setAside: [], carried: [] };
  let balance = 0;
  for (let k = 0; k < cycles; k++) {
    const start = paydays[k];
    const horizon = addDays(start, LOOKAHEAD_DAYS);
    const upcoming = dues.filter((d) => d.date >= start && d.date <= horizon);
    const share = evenShare(upcoming, paydays, k, balance);
    balance += share - totalDue(dues, start, addDays(paydays[k + 1], -1));
    fund.setAside.push(share);
    fund.carried.push(balance);
  }
  return fund;
}
