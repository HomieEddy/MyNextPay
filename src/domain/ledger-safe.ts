import type { Cycle } from "./cycles";
import type { IsoDate } from "./dates";
import type { Cents } from "./money";
import {
  type Occurrence,
  occurrencesOf,
  type ScheduledItem,
} from "./occurrences";
import { ledgerBalance, ledgerSafeToSpend } from "./safe-to-spend";

export type LedgerEntry = {
  kind: "expense" | "income" | "unexpected";
  amount: Cents;
  date: IsoDate;
};

export type LedgerInput = {
  today: IsoDate;
  openingBalance: Cents;
  openingBalanceDate: IsoDate | null;
  bills: ScheduledItem[];
  entries: LedgerEntry[];
  paidKeys: ReadonlySet<string>;
};

/** Money in the account today: opening balance, plus everything that happened since it was set. */
function balanceToday(input: LedgerInput, incomes: ScheduledItem[]): Cents {
  const from = input.openingBalanceDate;
  if (!from) return input.openingBalance;
  const { today, paidKeys } = input;
  const received = occurrencesOf(incomes, from, today, today, paidKeys).map(
    (o) => o.amount,
  );
  const paidBills = occurrencesOf(input.bills, from, today, today, paidKeys)
    .filter((o) => o.paid)
    .map((o) => -o.amount);
  const logged = input.entries
    .filter((e) => e.date >= from && e.date <= today)
    .map((e) => (e.kind === "income" ? e.amount : -e.amount));
  return ledgerBalance(input.openingBalance, [
    ...received,
    ...paidBills,
    ...logged,
  ]);
}

export function ledgerSafe(
  input: LedgerInput,
  cycle: Cycle,
  bills: Occurrence[],
  incomes: ScheduledItem[],
  heldForLaterBills: Cents,
): Cents {
  const expected = occurrencesOf(
    incomes,
    cycle.start,
    cycle.end,
    input.today,
    input.paidKeys,
  )
    .filter((o) => o.date > input.today)
    .map((o) => o.amount);
  return ledgerSafeToSpend({
    balance: balanceToday(input, incomes),
    incomeStillExpected: expected,
    billsStillDue: bills.filter((b) => !b.paid).map((b) => b.amount),
    heldForLaterBills,
  });
}
