import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney, labelize } from "../api";

const BRAND = "#0f766e";
const BRAND_LIGHT = "#99d5cf";
const GRAY = "#d6d3d1";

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
          <h2>Quotation value, last 6 months</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={charts.quotationsByMonth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickFormatter={shortMoney} tickLine={false} axisLine={false} fontSize={12} width={56} />
                <Tooltip formatter={(value) => formatMoney(value)} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="quoted" name="Quoted" fill={BRAND_LIGHT} radius={[4, 4, 0, 0]} />
                <Bar dataKey="accepted" name="Accepted" fill={BRAND} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2>Projects by status</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={statusData} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e7e5e4" />
                <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                <YAxis type="category" dataKey="label" tickLine={false} axisLine={false} fontSize={12} width={90} />
                <Tooltip />
                <Bar dataKey="count" name="Projects" fill={BRAND} radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {charts.budgetVsSpent.length > 0 && (
        <section className="card">
          <h2>Budget vs spent, active projects</h2>
          <div className="chart">
            <ResponsiveContainer width="100%" height={60 + charts.budgetVsSpent.length * 48}>
              <BarChart data={charts.budgetVsSpent} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e7e5e4" />
                <XAxis type="number" tickFormatter={shortMoney} tickLine={false} axisLine={false} fontSize={12} />
                <YAxis type="category" dataKey="project" tickLine={false} axisLine={false} fontSize={12} width={200} />
                <Tooltip formatter={(value) => formatMoney(value)} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="budget" name="Budget" fill={GRAY} radius={[0, 4, 4, 0]} barSize={14} />
                <Bar dataKey="spent" name="Spent" fill={BRAND} radius={[0, 4, 4, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </>
  );
}
