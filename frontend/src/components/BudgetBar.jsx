import { formatMoney } from "../api";

export default function BudgetBar({ budget, spent }) {
  const percent = budget > 0 ? Math.round((spent / budget) * 100) : 0;

  return (
    <div>
      <div className="row-between small">
        <span>{formatMoney(spent)} spent of {formatMoney(budget)}</span>
        <span className={percent > 100 ? "text-red bold" : "muted"}>{budget > 0 ? percent + "%" : "No budget set"}</span>
      </div>
      {percent > 100 && <p className="small text-red mt-1">Over budget by {formatMoney(spent - budget)}</p>}
    </div>
  );
}
