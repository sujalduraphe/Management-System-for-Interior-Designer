import { labelize } from "../api";

const COLORS = {
  green: ["completed", "done", "accepted", "low", "created", "added"],
  blue: ["in_progress", "sent", "approved", "design", "updated"],
  amber: ["on_hold", "medium", "enquiry", "not_started"],
  red: ["cancelled", "rejected", "overdue", "high", "deleted", "removed"],
};

export default function Badge({ value }) {
  let color = "";
  Object.keys(COLORS).forEach((key) => {
    if (COLORS[key].includes(value)) color = " badge-" + key;
  });
  return <span className={"badge" + color}>{labelize(value)}</span>;
}
