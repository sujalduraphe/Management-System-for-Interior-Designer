import { labelize } from "../../utils/format";

const COLORS = {
  green: ["completed", "done", "accepted", "low"],
  blue: ["in_progress", "sent", "approved", "design"],
  amber: ["on_hold", "medium", "enquiry", "todo"],
  red: ["cancelled", "rejected", "overdue", "high"],
};

const STYLES = {
  green: "bg-green-100 text-green-800",
  blue: "bg-blue-100 text-blue-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-800",
  gray: "bg-gray-200 text-gray-700",
};

export default function Badge({ value }) {
  const color = Object.keys(COLORS).find((key) => COLORS[key].includes(value)) || "gray";
  return <span className={`inline-block rounded px-1.5 py-0.5 text-xs whitespace-nowrap ${STYLES[color]}`}>{labelize(value)}</span>;
}
