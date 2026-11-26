import { labelize } from "../api";

const COLORS = {
  green: ["completed", "done", "accepted", "low"],
  blue: ["in_progress", "sent", "approved", "design"],
  amber: ["on_hold", "medium", "enquiry", "todo"],
  red: ["cancelled", "rejected", "overdue", "high"],
};

export default function Badge({ value }) {
  let color = "";
  Object.keys(COLORS).forEach((key) => {
    if (COLORS[key].includes(value)) color = " badge-" + key;
  });
  return <span className={"badge" + color}>{labelize(value)}</span>;
}
