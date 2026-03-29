import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Legend,
} from "recharts";
import { useReceiptStore } from "../../store/receiptStore";
import { useState } from "react";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-vault-surface border-vault rounded-xl p-3 shadow-xl">
      <p className="text-xs text-vault-muted mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="text-sm font-mono font-bold" style={{ color: p.color }}>
          ₹{Number(p.value).toLocaleString("en-IN")}
        </p>
      ))}
    </div>
  );
}

export default function SpendingChart() {
  const { receipts } = useReceiptStore();
  const [view, setView] = useState("monthly");

  // Monthly data for current year
  const monthlyData = MONTHS.map((month, i) => {
    const total = receipts
      .filter((r) => {
        const d = new Date(r.purchaseDate);
        return d.getMonth() === i && d.getFullYear() === new Date().getFullYear();
      })
      .reduce((s, r) => s + (r.price || 0), 0);
    return { month, total };
  });

  // Yearly data (last 3 years)
  const currentYear = new Date().getFullYear();
  const yearlyData = [currentYear - 2, currentYear - 1, currentYear].map((year) => {
    const total = receipts
      .filter((r) => new Date(r.purchaseDate).getFullYear() === year)
      .reduce((s, r) => s + (r.price || 0), 0);
    return { year: String(year), total };
  });

  const data = view === "monthly" ? monthlyData : yearlyData;
  const xKey = view === "monthly" ? "month" : "year";

  return (
    <div className="bg-vault-card border-vault rounded-2xl p-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display font-bold text-vault-text">Spending Trend</h3>
        <div className="flex gap-1 bg-vault-bg rounded-lg p-1">
          {["monthly", "yearly"].map((v) => (
            <button key={v} onClick={() => setView(v)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${view === v ? "bg-vault-accent text-white" : "text-vault-muted hover:text-vault-text"}`}>
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barSize={view === "monthly" ? 18 : 40}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" vertical={false} />
          <XAxis dataKey={xKey} tick={{ fill: "#8888aa", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#8888aa", fontSize: 11 }} axisLine={false} tickLine={false}
            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(108,99,255,0.05)" }} />
          <Bar dataKey="total" fill="#6c63ff" radius={[4, 4, 0, 0]}
            label={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}