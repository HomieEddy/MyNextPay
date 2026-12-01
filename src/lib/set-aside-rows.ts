import type { SetAside } from "@/domain/cycle-summary";
import { formatMoney } from "@/domain/money";
import { shortDate } from "./format-date";

export type SetAsideRow = {
  key: number;
  name: string;
  detail: string;
  amount: string;
};

function detail(row: SetAside): string {
  const due = row.nextDue ? `Next due ${shortDate(row.nextDue)}` : "Not due";
  if (row.carried <= 0) return due;
  return `${due} · ${formatMoney(row.carried)} saved after this cycle`;
}

/** One row per bill, biggest set-aside first. Bills needing nothing are left out. */
export function toSetAsideRows(setAsides: SetAside[]): SetAsideRow[] {
  return setAsides
    .filter((row) => row.amount > 0 || row.carried > 0)
    .toSorted((a, b) => b.amount - a.amount)
    .map((row) => ({
      key: row.itemId,
      name: row.name,
      detail: detail(row),
      amount: formatMoney(row.amount),
    }));
}
