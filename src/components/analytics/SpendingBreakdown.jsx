import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useReceiptStore } from "../../store/receiptStore";

const COLORS = ["#6c63ff","#f5c518","#00d68f","#ff4d6d","#38bdf8","#fb923c","#a78bfa","#34d399","#f472b6","#60a5fa"];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { name, value, payload: d } = payload[0];
  return (
    <div className="bg-vault-surface border-vault rounded-xl p-3 shadow-xl">
      <p className="text-sm font-medium text-vault-text">{name}</p>
      <p className="text-sm font-mono text-vault-accent">₹{Number(value).toLocaleString("en-IN")}</p>
      <p className="text-xs text-vault-muted">{d.count} receipt{d.count !== 1 ? "s" : ""}</p>
    </div>
  );
}

export default function SpendingBreakdown() {
  const { receipts } = useReceiptStore();

  const categoryMap = {};
  receipts.forEach((r) => {
    if (!categoryMap[r.category]) categoryMap[r.category] = { value: 0, count: 0 };
    categoryMap[r.category].value += r.price || 0;
    categoryMap[r.category].count += 1;
  });

  const data = Object.entries(categoryMap)
    .map(([name, d]) => ({ name, ...d }))
    .sort((a, b) => b.value - a.value);

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="bg-vault-card border-vault rounded-2xl p-5">
      <h3 className="font-display font-bold text-vault-text mb-4">Category Breakdown</h3>
      <div className="flex items-center gap-4">
        <ResponsiveContainer width="50%" height={200}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
              dataKey="value" paddingAngle={3}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-2 overflow-auto max-h-52">
          {data.map((d, i) => (
            <div key={d.name} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
              <span className="text-xs text-vault-subtext flex-1 truncate">{d.name}</span>
              <span className="text-xs font-mono text-vault-text font-medium">
                {total > 0 ? ((d.value / total) * 100).toFixed(0) : 0}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}