import type { SetAsideRow } from "@/lib/set-aside-rows";
import { BillCheck } from "./bill-check";
import { MarkAllPaidButton } from "./mark-all-paid-button";
import { SetAsideList } from "./set-aside-list";
import type { SheetRow } from "./sheet-rows";

function DueList({ rows, total }: { rows: SheetRow[]; total: string }) {
  if (rows.length === 0)
    return <div className="past">No bills due this cycle.</div>;
  return (
    <>
      <div className="list">
        {rows.map((row) => (
          <BillCheck
            key={row.key}
            itemId={row.itemId}
            dueDate={row.date}
            name={row.name}
            paid={row.paid}
          >
            <div className="t">
              <b>{row.name}</b>
              <span>{row.detail}</span>
            </div>
            <span className="a num">{row.amount}</span>
          </BillCheck>
        ))}
      </div>
      <MarkAllPaidButton
        unpaid={rows
          .filter((row) => !row.paid)
          .map((row) => ({ itemId: row.itemId, dueDate: row.date }))}
      />
      <p className="small mt-3">
        Due this cycle: {total}. Paying a bill doesn't change safe-to-spend; it
        was already set aside.
      </p>
    </>
  );
}

export function BillsSheet({
  rows,
  total,
  setAsides,
  setAsideTotal,
}: {
  rows: SheetRow[];
  total: string;
  setAsides: SetAsideRow[];
  setAsideTotal: string;
}) {
  return (
    <>
      <DueList rows={rows} total={total} />
      <SetAsideList rows={setAsides} total={setAsideTotal} />
    </>
  );
}
