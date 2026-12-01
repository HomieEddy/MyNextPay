import type { CycleSummary } from "@/domain/cycle-summary";
import { formatMoney } from "@/domain/money";
import { type CycleStatus, STATUS_LABEL } from "@/domain/status";
import { shortDate } from "./format-date";
import { offsetHref } from "./home-view";

export type CycleCardView = {
  offset: number;
  label: string;
  sub: string;
  status: CycleStatus;
  statusLabel: string;
  safe: string;
  negative: boolean;
  income: string;
  setAside: string;
  billsNote: string;
  perDay: string;
  href: string | null;
};

/** Where the set-aside goes: bills due now, and what stays saved for later ones. */
function billsNote(summary: CycleSummary): string {
  const due = `${formatMoney(summary.bills)} in bills due`;
  if (summary.carried <= 0) return due;
  return `${due} · ${formatMoney(summary.carried)} saved for later bills`;
}

export function toCycleCard(
  summary: CycleSummary,
  offset: number,
): CycleCardView {
  const { cycle } = summary;
  return {
    offset,
    label: `${shortDate(cycle.start)} – ${shortDate(cycle.end)}`,
    sub: offset === 0 ? "Current cycle" : `Payday ${shortDate(cycle.start)}`,
    status: summary.status,
    statusLabel: STATUS_LABEL[summary.status],
    safe: formatMoney(summary.safeToSpend),
    negative: summary.safeToSpend < 0,
    income: formatMoney(summary.income),
    setAside: formatMoney(summary.setAside),
    billsNote: billsNote(summary),
    perDay: formatMoney(summary.dailyAllowance),
    href: offsetHref(offset),
  };
}
