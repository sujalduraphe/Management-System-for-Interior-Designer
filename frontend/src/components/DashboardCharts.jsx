import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney, labelize } from "../api";

const BRAND = "#b45a3c";
const MUTED = "#dccbbd";
const GRID = "#ece5dd";

// ₹4500000 -> ₹45L
function shortMoney(value) {
  const round = (n) => String(Number(n.toFixed(1)));
  if (value >= 10000000) return "₹" + round(value / 10000000) + "Cr";
  if (value >= 100000) return "₹" + round(value / 100000) + "L";
  if (value >= 1000) return "₹" + round(value / 1000) + "K";
  return "₹" + value;
}

export default function DashboardCharts({ charts }) {
  const statusData = charts.projectsByStatus.map((s) => ({ ...s, label: labelize(s.status) }));

  return (
    <>
      <section className="grid-2">
        <div className="card">
          <h2>Projects by status</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={statusData} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={GRID} />
                <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                <YAxis type="category" dataKey="label" tickLine={false} axisLine={false} fontSize={12} width={90} />
                <Tooltip />
                <Bar dataKey="count" name="Projects" fill={BRAND} radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2>Budget vs spent, active projects</h2>
          {charts.budgetVsSpent.length === 0 && <p className="muted mt-1">No active projects.</p>}
          {charts.budgetVsSpent.length > 0 && (
            <div className="chart">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={charts.budgetVsSpent} layout="vertical" margin={{ left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={GRID} />
                  <XAxis type="number" tickFormatter={shortMoney} tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis type="category" dataKey="project" tickLine={false} axisLine={false} fontSize={12} width={130} />
                  <Tooltip formatter={(value) => formatMoney(value)} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} formatter={(value) => <span className="muted">{value}</span>} />
                  <Bar dataKey="budget" name="Budget" fill={MUTED} radius={[0, 4, 4, 0]} barSize={12} />
                  <Bar dataKey="spent" name="Spent" fill={BRAND} radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
