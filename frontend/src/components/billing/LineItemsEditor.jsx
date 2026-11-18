import { UNITS } from "../../utils/constants";
import { formatMoney, toOptions } from "../../utils/format";

export const emptyItem = () => ({ description: "", room: "", quantity: 1, unit: "piece", rate: 0 });

export default function LineItemsEditor({ items, onChange }) {

  const update = (index, changes) => onChange(items.map((item, i) => (i === index ? { ...item, ...changes } : item)));

  return (
    <div className="overflow-x-auto">
      <table className="table min-w-[800px] table-fixed">
        <colgroup>
          <col />
          <col className="w-36" />
          <col className="w-24" />
          <col className="w-28" />
          <col className="w-32" />
          <col className="w-28" />
          <col className="w-14" />
        </colgroup>
        <thead>
          <tr>
            <th>Description *</th>
            <th>Room</th>
            <th>Qty</th>
            <th>Unit</th>
            <th>Rate (₹)</th>
            <th className="text-right">Amount</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={index} className="[&_td]:px-1.5 [&_td]:py-2 [&_.input]:px-2">
              <td>
                <input className="input" required value={item.description} onChange={(e) => update(index, { description: e.target.value })} />
              </td>
              <td>
                <input className="input" value={item.room || ""} onChange={(e) => update(index, { room: e.target.value })} />
              </td>
              <td>
                <input className="input" type="number" min="0" step="any" required value={item.quantity} onChange={(e) => update(index, { quantity: e.target.value })} />
              </td>
              <td>
                <select className="input" value={item.unit} onChange={(e) => update(index, { unit: e.target.value })}>
                  {toOptions(UNITS).map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <input className="input" type="number" min="0" step="any" required value={item.rate} onChange={(e) => update(index, { rate: e.target.value })} />
              </td>
              <td className="text-right whitespace-nowrap">{formatMoney((Number(item.quantity) || 0) * (Number(item.rate) || 0))}</td>
              <td>
                <button type="button" className="btn-ghost btn-sm text-red-600" disabled={items.length === 1} onClick={() => onChange(items.filter((_, i) => i !== index))} title="Remove row">
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="btn-secondary btn-sm mt-3" onClick={() => onChange([...items, emptyItem()])}>
        Add item
      </button>
    </div>
  );
}
