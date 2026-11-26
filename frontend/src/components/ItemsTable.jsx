import { formatMoney, labelize } from "../api";

// read-only table of quotation line items with totals (staff page + client portal)
export default function ItemsTable({ quote }) {
  return (
    <div className="card flush">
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
          {quote.items.map((item, i) => (
            <tr key={item._id || i}>
              <td>{i + 1}</td>
              <td>{item.description}</td>
              <td>{item.room || "-"}</td>
              <td className="text-right">{item.quantity}</td>
              <td>{labelize(item.unit)}</td>
              <td className="text-right">{formatMoney(item.rate)}</td>
              <td className="text-right">{formatMoney(item.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><td colSpan="6">Subtotal</td><td>{formatMoney(quote.subtotal)}</td></tr>
          {quote.discountAmount > 0 && (
            <tr><td colSpan="6">Discount ({quote.discountPercent}%)</td><td>- {formatMoney(quote.discountAmount)}</td></tr>
          )}
          <tr><td colSpan="6">GST ({quote.taxRate}%)</td><td>{formatMoney(quote.taxAmount)}</td></tr>
          <tr className="bold"><td colSpan="6">Total</td><td>{formatMoney(quote.total)}</td></tr>
        </tfoot>
      </table>
    </div>
  );
}
