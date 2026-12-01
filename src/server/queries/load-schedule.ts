import "server-only";
import { type LedgerEntry, paidKey } from "@/domain/cycle-summary";
import type { IsoDate } from "@/domain/dates";
import type { Db } from "../db/client";
import { listBillPayments } from "../repos/bill-payment-repo";
import { listEntries } from "../repos/entry-repo";
import { listRecurringItems } from "../repos/recurring-repo";
import { findSettings } from "../repos/settings-repo";
import { toScheduledItem } from "./to-scheduled-item";

/** A bill starts being saved for on the day it was added (createdAt is "yyyy-mm-dd hh:mm:ss"). */
function fundStart(createdAt: string): IsoDate {
  return createdAt.slice(0, 10);
}

/** Everything the cycle and calendar math needs, or null before setup is finished. */
export function loadSchedule(db: Db) {
  const settings = findSettings(db);
  if (!settings) return null;

  const rows = listRecurringItems(db);
  const entries: LedgerEntry[] = listEntries(db).map((e) => ({
    kind: e.kind,
    amount: e.amount,
    date: e.date,
  }));
  const billRows = rows.filter((r) => r.kind === "bill");
  return {
    settings,
    bills: billRows.map(toScheduledItem),
    fundStarts: new Map(billRows.map((r) => [r.id, fundStart(r.createdAt)])),
    incomes: rows.filter((r) => r.kind === "income").map(toScheduledItem),
    entries,
    paidKeys: new Set(
      listBillPayments(db).map((p) => paidKey(p.itemId, p.dueDate)),
    ),
  };
}
