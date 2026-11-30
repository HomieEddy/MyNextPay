import type { SetAsideRow } from "@/lib/set-aside-rows";

/** What each bill takes from this cycle's paycheck. */
export function SetAsideList({
  rows,
  total,
}: {
  rows: SetAsideRow[];
  total: string;
}) {
  if (rows.length === 0) return null;
  return (
    <>
      <h3 className="small mt-5 mb-2">Set aside this payday · {total}</h3>
      <div className="list">
        {rows.map((row) => (
          <div key={row.key} className="row">
            <div className="t">
              <b>{row.name}</b>
              <span>{row.detail}</span>
            </div>
            <span className="a num">{row.amount}</span>
          </div>
        ))}
      </div>
      <p className="small mt-3">
        Each bill gets an even share from every paycheck before it is due, so it
        is fully covered on the day.
      </p>
    </>
  );
}
