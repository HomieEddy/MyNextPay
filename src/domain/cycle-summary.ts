import {
  cycleSetAsides,
  type SetAside,
  totalCarried,
  totalSetAside,
} from "./cycle-set-asides";
import { type Cycle, cycleFor, daysLeft, type PayFrequency } from "./cycles";
import { type IsoDate, isBetween } from "./dates";
import type { LedgerEntry } from "./ledger-safe";
import { ledgerSafe } from "./ledger-safe";
import { type Cents, sumCents } from "./money";
import {
  type Occurrence,
  occurrencesOf,
  paycheckItem,
  type ScheduledItem,
} from "./occurrences";
import { dailyAllowance, simpleSafeToSpend } from "./safe-to-spend";
import { type CycleStatus, cycleStatus } from "./status";

export type { SetAside } from "./cycle-set-asides";
export type { LedgerEntry } from "./ledger-safe";
export type { Occurrence, ScheduledItem } from "./occurrences";
export { paidKey } from "./occurrences";

export type TrackingMode = "simple" | "ledger";

export type CycleInput = {
  today: IsoDate;
  /** 0 = the cycle containing today, -1 = the one before, 1 = the one after. */
  offset: number;
  anchor: IsoDate;
  frequency: PayFrequency;
  payAmount: Cents;
  mode: TrackingMode;
  openingBalance: Cents;
  openingBalanceDate: IsoDate | null;
  floor: Cents;
  bills: ScheduledItem[];
  incomes: ScheduledItem[];
  entries: LedgerEntry[];
  /** Keys from `paidKey()` for bill occurrences that were marked paid. */
  paidKeys: ReadonlySet<string>;
  /** The day each bill (by id) started being saved for. */
  fundStarts: ReadonlyMap<number, IsoDate>;
};

export type CycleSummary = {
  cycle: Cycle;
  isCurrent: boolean;
  mode: TrackingMode;
  safeToSpend: Cents;
  status: CycleStatus;
  floor: Cents;
  income: Cents;
  /** Bills due this cycle. */
  bills: Cents;
  /** Put aside from this cycle's income so every bill is covered when due. */
  setAside: Cents;
  /** Left in the bill funds after this cycle, for bills due later. */
  carried: Cents;
  setAsides: SetAside[];
  spent: Cents;
  billOccurrences: Occurrence[];
  incomeOccurrences: Occurrence[];
  days: number;
  dailyAllowance: Cents;
};

function totalOf(rows: Occurrence[]): Cents {
  return sumCents(rows.map((row) => row.amount));
}

export function computeCycle(input: CycleInput): CycleSummary {
  const { today, paidKeys, mode } = input;
  const cycle = cycleFor(input.anchor, input.frequency, today, input.offset);
  const paycheck = paycheckItem(input.anchor, input.frequency, input.payAmount);
  const incomeItems = [paycheck, ...input.incomes];
  const bills = occurrencesOf(
    input.bills,
    cycle.start,
    cycle.end,
    today,
    paidKeys,
  );
  const incomes = occurrencesOf(
    incomeItems,
    cycle.start,
    cycle.end,
    today,
    paidKeys,
  );
  const spendKinds =
    mode === "ledger" ? ["expense", "unexpected"] : ["unexpected"];
  const spent = sumCents(
    input.entries
      .filter(
        (e) =>
          isBetween(e.date, cycle.start, cycle.end) &&
          spendKinds.includes(e.kind),
      )
      .map((e) => e.amount),
  );
  const income = totalOf(incomes);
  const setAsides = cycleSetAsides({ ...input, cycle });
  const setAside = totalSetAside(setAsides);
  const carried = totalCarried(setAsides);
  const safeToSpend =
    mode === "simple"
      ? simpleSafeToSpend({
          income: [income],
          setAside: [setAside],
          unexpected: [spent],
        })
      : ledgerSafe(input, cycle, bills, incomeItems, carried);
  const isCurrent = input.offset === 0;
  const days =
    mode === "simple"
      ? cycle.lengthDays
      : isCurrent
        ? daysLeft(cycle, today)
        : cycle.lengthDays;
  return {
    cycle,
    isCurrent,
    mode,
    safeToSpend,
    status: cycleStatus(safeToSpend, input.floor),
    floor: input.floor,
    income,
    bills: totalOf(bills),
    setAside,
    carried,
    setAsides,
    spent,
    billOccurrences: bills,
    incomeOccurrences: incomes,
    days,
    dailyAllowance: dailyAllowance(safeToSpend, Math.max(1, days)),
  };
}
