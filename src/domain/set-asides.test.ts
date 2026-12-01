import { describe, expect, it } from "vitest";
import { paydaysBetween } from "./cycles";
import { addDays } from "./dates";
import { occurrencesBetween, type Schedule } from "./schedules";
import { planBillFund } from "./set-asides";

const paydays = paydaysBetween(
  "2026-11-06",
  "biweekly",
  "2026-11-20",
  "2029-01-01",
);
const rentSchedule: Schedule = {
  kind: "monthly",
  dayOfMonth: 1,
  everyMonths: 1,
  startDate: "2026-01-01",
};
type Bill = { amount: number; schedule: Schedule };

const rent: Bill = { amount: 125000, schedule: rentSchedule };
const yearly: Bill = {
  amount: 120000,
  schedule: {
    kind: "interval",
    everyDays: 365,
    startDate: "2027-11-15",
  },
};

/** Fund balance just before each due date never dips below zero. */
function alwaysCovered(bill: Bill, cycles: number) {
  const fund = planBillFund(bill, paydays, cycles);
  let balance = 0;
  for (let k = 0; k < cycles; k++) {
    balance += fund.setAside[k] ?? 0;
    const due = occurrencesBetween(
      bill.schedule,
      paydays[k] ?? "",
      addDays(paydays[k + 1] ?? "", -1),
    ).length;
    balance -= due * bill.amount;
    if (balance < 0) return false;
  }
  return true;
}

describe("planBillFund", () => {
  it("takes the whole bill from the only paycheck before it", () => {
    const fund = planBillFund(rent, paydays, 1);
    expect(fund.setAside).toEqual([125000]);
    expect(fund.carried).toEqual([0]);
  });

  it("then spreads rent evenly over the paychecks before each due date", () => {
    const fund = planBillFund(rent, paydays, 30);
    const steady = fund.setAside.slice(1);
    expect(Math.max(...steady) - Math.min(...steady)).toBeLessThan(1100);
    expect(Math.max(...steady)).toBeLessThan(60000);
  });

  it("covers every rent payment on its due date", () => {
    expect(alwaysCovered(rent, 52)).toBe(true);
  });

  it("spreads a yearly bill over the whole year", () => {
    const fund = planBillFund(yearly, paydays, 26);
    expect(fund.setAside[0]).toBe(Math.ceil(120000 / 26));
    expect(alwaysCovered(yearly, 52)).toBe(true);
  });

  it("keeps what is not spent yet in the fund", () => {
    const fund = planBillFund(yearly, paydays, 3);
    expect(fund.carried).toEqual([4616, 9232, 13848]);
  });

  it("works with weekly pay and a weekly bill", () => {
    const weekly = paydaysBetween(
      "2026-11-06",
      "weekly",
      "2026-11-20",
      "2028-06-01",
    );
    const groceries: Bill = {
      amount: 10000,
      schedule: {
        kind: "weekly",
        weekday: 5,
        everyWeeks: 1,
        startDate: "2026-01-02",
      },
    };
    expect(planBillFund(groceries, weekly, 4).setAside).toEqual([
      10000, 10000, 10000, 10000,
    ]);
  });

  it("sets aside for both weekly bills that land in a biweekly cycle", () => {
    const lunches: Bill = {
      amount: 5000,
      schedule: {
        kind: "weekly",
        weekday: 1,
        everyWeeks: 1,
        startDate: "2026-01-05",
      },
    };
    const fund = planBillFund(lunches, paydays, 6);
    expect(fund.setAside).toEqual([10000, 10000, 10000, 10000, 10000, 10000]);
    expect(alwaysCovered(lunches, 52)).toBe(true);
  });

  it("covers a bill every 2 Mondays on monthly pay, with 2 or 3 in a cycle", () => {
    const monthlyPay = paydaysBetween(
      "2026-11-01",
      "monthly",
      "2026-11-01",
      "2029-01-01",
    );
    const daycare: Bill = {
      amount: 40000,
      schedule: {
        kind: "weekly",
        weekday: 1,
        everyWeeks: 2,
        startDate: "2026-11-02",
      },
    };
    const fund = planBillFund(daycare, monthlyPay, 13);
    let balance = 0;
    for (let k = 0; k < 13; k++) {
      balance += fund.setAside[k] ?? 0;
      balance -=
        occurrencesBetween(
          daycare.schedule,
          monthlyPay[k] ?? "",
          addDays(monthlyPay[k + 1] ?? "", -1),
        ).length * daycare.amount;
      expect(balance).toBeGreaterThanOrEqual(0);
    }
    expect(fund.setAside[0]).toBe(3 * 40000);
    // 26 payments a year over 12 paychecks is about 86,667 each.
    expect(Math.max(...fund.setAside.slice(1))).toBeLessThan(90000);
  });

  it("spreads a quarterly bill over the paychecks before it", () => {
    const quarterly: Bill = {
      amount: 30000,
      schedule: {
        kind: "monthly",
        dayOfMonth: 15,
        everyMonths: 3,
        startDate: "2027-02-01",
      },
    };
    expect(alwaysCovered(quarterly, 26)).toBe(true);
    const shares = planBillFund(quarterly, paydays, 26).setAside;
    expect(Math.max(...shares)).toBeLessThan(30000 / 6);
  });
});
