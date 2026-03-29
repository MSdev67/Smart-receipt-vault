import BudgetTracker from "../components/budget/BudgetTracker";
import { useBudgetStore } from "../store/budgetStore";
import { useReceiptStore } from "../store/receiptStore";
import StatsCard from "../components/dashboard/StatsCard";
import { Wallet, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";

export default function Budget() {
  const { receipts } = useReceiptStore();
  const { getSpendingByCategory, period } = useBudgetStore();
  const data = getSpendingByCategory(receipts);

  const totalBudget = data.reduce((s, d) => s + d.budget, 0);
  const totalSpent = data.reduce((s, d) => s + d.spent, 0);
  const overCount = data.filter((d) => d.over).length;
  const safeCount = data.filter((d) => !d.over && d.spent > 0).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Budget" value={`₹${(totalBudget / 1000).toFixed(0)}K`} icon={Wallet} accent="accent"
          sub={period === "monthly" ? "This month" : "This year"} />
        <StatsCard title="Total Spent" value={`₹${(totalSpent / 1000).toFixed(0)}K`} icon={TrendingDown}
          accent={totalSpent > totalBudget ? "red" : "green"} sub={`${((totalSpent / totalBudget) * 100).toFixed(0)}% of budget`} />
        <StatsCard title="Over Budget" value={overCount} icon={AlertTriangle} accent="red" sub="Categories exceeded" />
        <StatsCard title="On Track" value={safeCount} icon={CheckCircle} accent="green" sub="Categories in limit" />
      </div>
      <div className="bg-vault-card border-vault rounded-2xl p-5">
        <h3 className="font-display font-bold text-vault-text mb-1">Budget Limits</h3>
        <p className="text-xs text-vault-subtext mb-5">Click the ✏️ icon on any category to edit its budget limit.</p>
        <BudgetTracker />
      </div>
    </div>
  );
}