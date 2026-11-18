import { useState } from "react";
import api, { getErrorMessage } from "../../api/axios";
import { formatMoney } from "../../utils/format";
import { Input, Select } from "../ui";

const CURRENCIES = ["USD", "EUR", "GBP", "AUD", "CAD", "SGD", "JPY", "CHF"];

export default function CurrencyConverter({ amount: initialAmount = 100000 }) {
  const [amount, setAmount] = useState(initialAmount);
  const [to, setTo] = useState("USD");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const convert = async () => {
    setError("");
    try {
      const res = await api.get("/external/currency", { params: { amount, from: "INR", to } });
      setResult(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="card">
      <h2 className="mb-2">Currency converter</h2>
      <div className="flex flex-wrap items-end gap-2">
        <Input label="Amount (₹)" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-40" />
        <Select label="To" options={CURRENCIES.map((c) => ({ value: c, label: c }))} value={to} onChange={(e) => setTo(e.target.value)} />
        <button className="btn-secondary" onClick={convert}>
          Convert
        </button>
      </div>
      {result && (
        <p className="mt-2">
          {formatMoney(result.amount)} = <b>{result.converted.toLocaleString("en-IN")} {result.to}</b>{" "}
          <span className="text-xs text-gray-500">(rate {result.rate}, {result.date})</span>
        </p>
      )}
      {error && <p className="mt-2 text-red-600">{error}</p>}
    </div>
  );
}
