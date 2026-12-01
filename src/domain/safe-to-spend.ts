import { type Cents, sumCents } from "./money";

/** Simple mode: this cycle's income, minus what it sets aside for bills, minus big one-offs. */
export function simpleSafeToSpend(input: {
  income: Cents[];
  setAside: Cents[];
  unexpected: Cents[];
}): Cents {
  return (
    sumCents(input.income) -
    sumCents(input.setAside) -
    sumCents(input.unexpected)
  );
}

/**
 * Ledger mode: the real balance, plus income still coming, minus bills not yet
 * paid, minus what must stay in the bill funds for bills after this cycle.
 */
export function ledgerSafeToSpend(input: {
  balance: Cents;
  incomeStillExpected: Cents[];
  billsStillDue: Cents[];
  heldForLaterBills: Cents;
}): Cents {
  return (
    input.balance +
    sumCents(input.incomeStillExpected) -
    sumCents(input.billsStillDue) -
    input.heldForLaterBills
  );
}

/** Ledger balance: the opening balance plus every signed entry since (income +, spending -). */
export function ledgerBalance(openingBalance: Cents, entries: Cents[]): Cents {
  return openingBalance + sumCents(entries);
}

/** Per-day spending guide. Never negative; whole cents, rounded down. */
export function dailyAllowance(safeToSpend: Cents, days: number): Cents {
  if (days <= 0 || safeToSpend <= 0) return 0;
  return Math.floor(safeToSpend / days);
}
