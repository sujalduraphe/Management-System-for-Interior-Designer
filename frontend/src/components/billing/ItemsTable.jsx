import { formatMoney, labelize } from "../../utils/format";

export default function ItemsTable({ doc }) {
  return (
    <div className="card overflow-x-auto p-0">
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Description</th>
            <th>Room</th>
            <th className="text-right">Qty</th>
            <th>Unit</th>
            <th className="text-right">Rate</th>
            <th className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {doc.items.map((item, index) => (
            <tr key={item._id || index}>
              <td>{index + 1}</td>
              <td>{item.description}</td>
              <td>{item.room || "-"}</td>
              <td className="text-right">{item.quantity}</td>
              <td>{labelize(item.unit)}</td>
              <td className="text-right">{formatMoney(item.rate)}</td>
              <td className="text-right">{formatMoney(item.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="text-right">
          <tr>
            <td colSpan={6}>Subtotal</td>
            <td>{formatMoney(doc.subtotal)}</td>
          </tr>
          {doc.discountAmount > 0 && (
            <tr>
              <td colSpan={6}>Discount ({doc.discountPercent}%)</td>
              <td>- {formatMoney(doc.discountAmount)}</td>
            </tr>
          )}
          <tr>
            <td colSpan={6}>GST ({doc.taxRate}%)</td>
            <td>{formatMoney(doc.taxAmount)}</td>
          </tr>
          <tr className="font-semibold">
            <td colSpan={6}>Total</td>
            <td>{formatMoney(doc.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
